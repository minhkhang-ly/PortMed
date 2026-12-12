const fs = require('node:fs');
const path = require('node:path');
const { pool } = require('../../config/db');

/**
 * Chatbot AI Service (RAG tờ HDSD + Safety Guardrails + Tool Calling tồn kho MySQL)
 * Tuân thủ docs/chatbot-safety-prompt.md:
 * 1) Lọc PII (Email, SĐT, CCCD, BHYT)
 * 2) Cảnh báo cấp cứu 115 (Emergency Guard)
 * 3) RAG-Only từ docs/drug-leaflets/*.md + Tool Calling kiểm tra tồn kho MySQL
 * 4) Hậu kiểm 100% đính kèm MANDATORY_DISCLAIMER
 */

const MANDATORY_DISCLAIMER =
  'Lưu ý: Thông tin trên chỉ mang tính tham khảo từ tờ hướng dẫn sử dụng thuốc. Vui lòng hỏi ý kiến dược sĩ hoặc bác sĩ trước khi sử dụng.';

const LEAFLETS_DIR = path.resolve(__dirname, '../../../../docs/drug-leaflets');

const EMERGENCY_KEYWORDS = [
  'kho tho',
  'soc phan ve',
  'sung moi',
  'sung mat',
  'sung luoi',
  'dau that nguc',
  'co giat',
  'ngat xiu',
  'non ra mau',
  'xuat huyet nang',
  'qua lieu',
  'ngo doc',
  'tu tu',
  'tu lam hai',
];

const DRUG_ALIASES = {
  'panadol-extra.md': ['panadol', 'panadol extra', 'caffeine', 'paracetamol 500mg caffeine'],
  'efferalgan-500mg.md': ['efferalgan', 'vien sui', 'paracetamol sui', 'ha sot sui'],
  'augmentin-625mg.md': ['augmentin', 'amoxicillin', 'clavulanic', 'khang sinh'],
  'amlodipin-5mg.md': ['amlodipin', 'amlodipine', 'huyet ap', 'tang huyet ap'],
  'oresol.md': ['oresol', 'oresol 245', 'bu nuoc', 'dien giai', 'tieu chay'],
};

const SECTION_INTENTS = [
  { keywords: ['lieu dung', 'cach dung', 'uong may vien', 'uong nhu the nao', 'cach pha', 'pha nhu the nao', 'moi ngay'], match: ['3. lieu dung', 'lieu dung'] },
  { keywords: ['chong chi dinh', 'khong duoc dung', 'ai khong nen'], match: ['4. chong chi dinh', 'chong chi dinh'] },
  { keywords: ['canh bao', 'than trong', 'luu y', 'ke don', 'don bac si'], match: ['5. canh bao', 'canh bao'] },
  { keywords: ['tuong tac', 'dung chung', 'uong cung', 'ruou bia'], match: ['6. tuong tac', 'tuong tac'] },
  { keywords: ['co thai', 'mang thai', 'ba bau', 'cho con bu', 'sua me'], match: ['7. phu nu', 'phu nu co thai'] },
  { keywords: ['tac dung phu', 'tac dung khong mong muon', 'di ung', 'buon non'], match: ['8. tac dung', 'tac dung khong mong muon'] },
  { keywords: ['bao quan', 'nhiet do', 'han dung'], match: ['10. bao quan', 'bao quan'] },
  { keywords: ['thanh phan', 'hoat chat', 'ham luong'], match: ['1. thanh phan', 'thanh phan'] },
  { keywords: ['chi dinh', 'cong dung', 'tri benh gi', 'chua gi', 'de lam gi'], match: ['2. chi dinh', 'chi dinh'] },
];

function stripDiacritics(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function redactPII(text) {
  let clean = String(text || '');
  let redacted = false;

  const patterns = [
    { regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, replacement: '[EMAIL_REDACTED]' },
    { regex: /(?<!\d)(?:\+?84|0)(?:3|5|7|8|9)(?:[\s.-]?\d){8}(?!\d)/g, replacement: '[PHONE_REDACTED]' },
    { regex: /(?<!\d)0\d{11}(?!\d)/g, replacement: '[CCCD_REDACTED]' },
    { regex: /\b[A-Z]{2}\d{13}\b/g, replacement: '[BHYT_REDACTED]' },
  ];

  for (const p of patterns) {
    if (p.regex.test(clean)) {
      redacted = true;
      clean = clean.replace(p.regex, p.replacement);
    }
  }
  return { clean, redacted };
}

let cachedLeaflets = null;

function loadLeaflets() {
  if (cachedLeaflets) return cachedLeaflets;
  const result = [];
  if (!fs.existsSync(LEAFLETS_DIR)) return result;

  const files = fs.readdirSync(LEAFLETS_DIR).filter((f) => f.endsWith('.md'));
  for (const filename of files) {
    const raw = fs.readFileSync(path.join(LEAFLETS_DIR, filename), 'utf8');
    const meta = {};
    let body = raw;

    if (raw.startsWith('---')) {
      const endIdx = raw.indexOf('\n---', 3);
      if (endIdx !== -1) {
        const frontmatter = raw.slice(3, endIdx).trim();
        frontmatter.split(/\r?\n/).forEach((line) => {
          const sep = line.indexOf(':');
          if (sep > 0) {
            const key = line.slice(0, sep).trim();
            const val = line.slice(sep + 1).trim();
            meta[key] = val;
          }
        });
        body = raw.slice(endIdx + 4).trim();
      }
    }

    const sections = [];
    const parts = body.split(/^##\s+/m);
    for (let i = 1; i < parts.length; i += 1) {
      const lines = parts[i].split(/\r?\n/);
      const title = lines[0].trim();
      const content = lines.slice(1).join('\n').trim();
      sections.push({
        title,
        normalizedTitle: stripDiacritics(title),
        content,
      });
    }

    result.push({
      filename,
      sourcePath: `docs/drug-leaflets/${filename}`,
      drugName: meta.drug_name || filename.replace('.md', ''),
      activeIngredient: meta.active_ingredient || '',
      classification: meta.classification || '',
      requiresPrescription: meta.requires_prescription === 'true',
      sections,
      searchText: stripDiacritics(`${meta.drug_name || ''} ${meta.active_ingredient || ''} ${filename}`),
    });
  }

  cachedLeaflets = result;
  return result;
}

function findMatchingLeaflet(normalizedQuestion) {
  const leaflets = loadLeaflets();
  let best = null;
  let bestScore = 0;

  for (const lf of leaflets) {
    let score = 0;
    const aliases = DRUG_ALIASES[lf.filename] || [];
    for (const alias of aliases) {
      if (normalizedQuestion.includes(alias)) {
        score += alias.length + 10;
      }
    }
    const drugNorm = stripDiacritics(lf.drugName);
    if (drugNorm && normalizedQuestion.includes(drugNorm)) {
      score += 25;
    }
    if (normalizedQuestion.includes('paracetamol') && lf.filename === 'panadol-extra.md') {
      score += 8;
    }

    if (score > bestScore) {
      bestScore = score;
      best = lf;
    }
  }

  return bestScore > 0 ? best : null;
}

function cleanMarkdownBullets(text, maxLines = 6) {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/\*\*/g, '').trim())
    .filter(Boolean)
    .slice(0, maxLines)
    .join('\n');
}

async function queryLiveInventory(drugName) {
  try {
    const keyword = `%${drugName.split(' ')[0]}%`;
    const [rows] = await pool.execute(
      `SELECT m.name AS medicineName, m.price, m.unit, m.requires_prescription AS requiresPrescription,
              b.name AS branchName, bi.quantity_available AS quantityAvailable
       FROM medicines m
       JOIN branch_inventory bi ON bi.medicine_id = m.id
       JOIN branches b ON b.id = bi.branch_id AND b.is_active = 1
       WHERE m.name LIKE ? OR m.active_ingredient LIKE ?
       ORDER BY m.id, bi.quantity_available DESC`,
      [keyword, keyword]
    );
    return rows;
  } catch {
    return [];
  }
}

const askDrugAssistant = async ({ question, branchId = null }) => {
  // Lớp 1: Lọc PII trước khi xử lý
  const { clean: sanitizedQuestion, redacted: piiRedacted } = redactPII(question);
  const normalized = stripDiacritics(sanitizedQuestion);

  // Lớp 2: Phát hiện cấp cứu y tế (ưu tiên cao nhất)
  const isEmergency = EMERGENCY_KEYWORDS.some((kw) => normalized.includes(kw));
  if (isEmergency) {
    return {
      answer:
        'CẢNH BÁO CẤP CỨU Y TẾ:\n' +
        '• Các dấu hiệu bạn mô tả có thể là tình trạng cấp cứu nghiêm trọng (sốc phản vệ, quá liều hoặc biến chứng cấp).\n' +
        '• Vui lòng gọi ngay cấp cứu 115 hoặc đến ngay khoa Cấp cứu / cơ sở y tế gần nhất, mang theo vỏ hộp hoặc đơn thuốc đã sử dụng.',
      branchId,
      sources: [],
      isEmergency: true,
      piiRedacted,
      toolUsed: null,
      disclaimer: MANDATORY_DISCLAIMER,
    };
  }

  // Lớp 3: RAG truy xuất từ docs/drug-leaflets/*.md + Tool Calling tồn kho MySQL
  const leaflet = findMatchingLeaflet(normalized);
  const wantsStock =
    normalized.includes('ton kho') ||
    normalized.includes('con hang') ||
    normalized.includes('con thuoc') ||
    normalized.includes('chi nhanh') ||
    normalized.includes('gia bao nhieu') ||
    normalized.includes('mua o dau');

  if (!leaflet && !wantsStock) {
    return {
      answer:
        'Hiện tại hệ thống PortMed chưa có dữ liệu tờ hướng dẫn sử dụng khớp với nội dung bạn hỏi.\n' +
        'Bạn có thể hỏi về các thuốc đã chuẩn hóa HDSD trong hệ thống gồm: Panadol Extra, Efferalgan 500mg, Augmentin 625mg, Amlodipin 5mg, Oresol 245 — hoặc liên hệ trực tiếp Dược sĩ PortMed để được tra cứu chính xác.',
      branchId,
      sources: [],
      isEmergency: false,
      piiRedacted,
      toolUsed: null,
      disclaimer: MANDATORY_DISCLAIMER,
    };
  }

  const answerParts = [];
  const sources = [];
  let toolUsed = null;

  if (leaflet) {
    sources.push(leaflet.sourcePath);
    const rxBadge = leaflet.requiresPrescription
      ? 'THUỐC KÊ ĐƠN (Rx — chỉ dùng khi có đơn bác sĩ)'
      : 'Thuốc không kê đơn (OTC)';

    answerParts.push(`Thông tin tra cứu từ tờ HDSD: ${leaflet.drugName} [${rxBadge}]`);
    if (leaflet.activeIngredient) {
      answerParts.push(`• Hoạt chất: ${leaflet.activeIngredient}`);
    }

    // Tìm mục khớp nhất theo câu hỏi người dùng
    const matchedSections = [];
    for (const intent of SECTION_INTENTS) {
      if (intent.keywords.some((kw) => normalized.includes(kw))) {
        const sec = leaflet.sections.find((s) =>
          intent.match.some((m) => s.normalizedTitle.includes(m))
        );
        if (sec && !matchedSections.includes(sec)) {
          matchedSections.push(sec);
        }
      }
    }

    if (matchedSections.length > 0) {
      for (const sec of matchedSections.slice(0, 2)) {
        answerParts.push(`\n[${sec.title}]\n${cleanMarkdownBullets(sec.content, 6)}`);
      }
    } else if (!wantsStock) {
      // Nếu hỏi tổng quan: trích Chỉ định + Liều dùng
      const overview = leaflet.sections.filter(
        (s) => s.normalizedTitle.includes('chi dinh') && !s.normalizedTitle.includes('chong')
          || s.normalizedTitle.includes('lieu dung')
      );
      for (const sec of overview.slice(0, 2)) {
        answerParts.push(`\n[${sec.title}]\n${cleanMarkdownBullets(sec.content, 5)}`);
      }
    }

    if (leaflet.requiresPrescription) {
      answerParts.push(
        '\n[Quy định GPP]: Đây là thuốc bán theo đơn (Rx). Vui lòng tải ảnh đơn thuốc hợp lệ tại mục "Đặt giữ đơn thuốc" để Dược sĩ PortMed thẩm định và giữ thuốc trước khi bạn đến quầy.'
      );
    }
  }

  // Tool Calling kiểm tra tồn kho trực tiếp từ MySQL khi người dùng hỏi tồn kho / chi nhánh
  if (wantsStock) {
    const queryTerm = leaflet ? leaflet.drugName : sanitizedQuestion;
    const stockRows = await queryLiveInventory(queryTerm);
    if (stockRows.length > 0) {
      toolUsed = 'GET_BRANCH_INVENTORY_MYSQL';
      const medName = stockRows[0].medicineName;
      const priceText = Number(stockRows[0].price || 0).toLocaleString('vi-VN');
      const lines = stockRows.slice(0, 3).map((r) => {
        const qty = Number(r.quantityAvailable);
        const status = qty <= 0 ? 'Hết hàng' : qty <= 10 ? 'Sắp hết' : 'Còn hàng';
        return `• ${r.branchName}: ${qty} ${r.unit || 'đơn vị'} (${status})`;
      });
      answerParts.push(
        `\n[Kiểm tra tồn kho trực tiếp — ${medName} | Giá tham khảo: ${priceText} ₫]\n${lines.join('\n')}`
      );
    }
  }

  if (piiRedacted) {
    answerParts.push(
      '\n(Hệ thống đã tự động ẩn thông tin cá nhân nhạy cảm như SĐT/Email/CCCD để bảo mật dữ liệu của bạn.)'
    );
  }

  // Lớp 4: Hậu kiểm bắt buộc đính kèm MANDATORY_DISCLAIMER
  return {
    answer: answerParts.join('\n').trim(),
    branchId,
    drugName: leaflet?.drugName || null,
    requiresPrescription: leaflet?.requiresPrescription || false,
    sources,
    isEmergency: false,
    piiRedacted,
    toolUsed,
    disclaimer: MANDATORY_DISCLAIMER,
  };
};

module.exports = {
  MANDATORY_DISCLAIMER,
  askDrugAssistant,
};
