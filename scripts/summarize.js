// scripts/summarize.js
// Utilitário opcional para testar o resumo de um PDF específico
import fs from "fs";
import pdfParseModule from "pdf-parse";
const pdfParse = (pdfParseModule && pdfParseModule.default) ? pdfParseModule.default : pdfParseModule;

const file = process.argv[2];
if (!file) {
  console.error("Uso: node scripts/summarize.js <caminho-do-pdf>");
  process.exit(1);
}

const buf = fs.readFileSync(file);
const data = await pdfParse(buf);
const txt = (data?.text || "").replace(/\s+/g, " ").trim();
const sents = txt.split(/(?<=[\.\!\?])\s+/).slice(0, 2).join(" ");
console.log((sents || txt.slice(0, 300)) + "...");
