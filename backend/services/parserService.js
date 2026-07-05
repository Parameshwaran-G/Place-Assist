const fs = require('fs');
const { PDFParse } = require('pdf-parse');
const mammoth = require('mammoth');
const path = require('path');

/**
 * Parses a PDF file and returns its text contents.
 * @param {string} filePath - Absolute path to the PDF file.
 * @returns {Promise<string>} - Extracted text.
 */
const parsePDF = async (filePath) => {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const parser = new PDFParse({ data: dataBuffer });
    const result = await parser.getText();
    await parser.destroy(); // Free memory
    return result.text;
  } catch (error) {
    throw new Error(`PDF Parsing failed: ${error.message}`);
  }
};

/**
 * Parses a DOCX file and returns its text contents.
 * @param {string} filePath - Absolute path to the DOCX file.
 * @returns {Promise<string>} - Extracted text.
 */
const parseDOCX = async (filePath) => {
  try {
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value; // The raw text
  } catch (error) {
    throw new Error(`DOCX Parsing failed: ${error.message}`);
  }
};

/**
 * Router-like parsing function that detects file type and routes to correct parser.
 * @param {string} filePath - Path to the file.
 * @returns {Promise<string>} - Extracted plain text.
 */
const parseResume = async (filePath) => {
  const ext = path.extname(filePath).toLowerCase();

  if (ext === '.pdf') {
    return await parsePDF(filePath);
  } else if (ext === '.docx') {
    return await parseDOCX(filePath);
  } else {
    throw new Error('Unsupported file extension. Only .pdf and .docx are supported.');
  }
};

module.exports = {
  parseResume,
  parsePDF,
  parseDOCX
};
