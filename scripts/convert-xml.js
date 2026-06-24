const { XMLParser } = require('fast-xml-parser');
const fs = require('fs');
const path = require('path');

const XML_PATH = path.join('C:\\Users\\LGCNS\\Downloads\\corp.xml');
const OUT_PATH = path.join(__dirname, '..', 'public', 'corp_data.json');

console.log('Reading corp.xml...');
const xml = fs.readFileSync(XML_PATH, 'utf-8');

const parser = new XMLParser({ ignoreAttributes: false });
const parsed = parser.parse(xml);

const rawList = parsed?.result?.list ?? [];
const companies = (Array.isArray(rawList) ? rawList : [rawList]).map((item) => ({
  corp_code: String(item.corp_code || '').padStart(8, '0'),
  corp_name: String(item.corp_name || '').trim(),
  corp_eng_name: String(item.corp_eng_name || '').trim(),
  stock_code: String(item.stock_code || '').trim(),
  modify_date: String(item.modify_date || '').trim(),
}));

console.log(`Parsed ${companies.length} companies.`);
fs.writeFileSync(OUT_PATH, JSON.stringify(companies, null, 0), 'utf-8');
console.log(`Saved to ${OUT_PATH}`);
