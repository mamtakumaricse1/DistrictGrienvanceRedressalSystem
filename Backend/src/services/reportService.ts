import { QueryTypes } from 'sequelize';
import PDFDocument from 'pdfkit';
import ExcelJS from 'exceljs';
import { Response } from 'express';
import { sequelize } from '../models';

type ReportType = 'daily' | 'weekly' | 'monthly' | 'department' | 'sla-breach' | 'feedback';

function getDateFilter(type: ReportType): { from: Date; to: Date } {
  const to = new Date();
  const from = new Date();
  switch (type) {
    case 'daily':
      from.setDate(from.getDate() - 1);
      break;
    case 'weekly':
      from.setDate(from.getDate() - 7);
      break;
    case 'monthly':
      from.setMonth(from.getMonth() - 1);
      break;
    default:
      from.setFullYear(from.getFullYear() - 1);
  }
  return { from, to };
}

async function fetchReportData(type: ReportType) {
  const { from, to } = getDateFilter(type);

  switch (type) {
    case 'department':
      return sequelize.query('SELECT * FROM vw_DepartmentGrievanceSummary', { type: QueryTypes.SELECT });
    case 'sla-breach':
      return sequelize.query('SELECT * FROM vw_SLABreachReport', { type: QueryTypes.SELECT });
    case 'feedback':
      return sequelize.query('SELECT * FROM vw_CitizenFeedbackReport', { type: QueryTypes.SELECT });
    default:
      return sequelize.query(
        `SELECT g.GrievanceNumber, g.Subject, u.FullName AS CitizenName, s.StatusName, g.SubmittedAt
         FROM Grievances g
         INNER JOIN Users u ON g.CitizenId = u.UserId
         INNER JOIN GrievanceStatus s ON g.StatusId = s.StatusId
         WHERE g.SubmittedAt BETWEEN :from AND :to
         ORDER BY g.SubmittedAt DESC`,
        { replacements: { from, to }, type: QueryTypes.SELECT }
      );
  }
}

export const reportService = {
  async generatePdf(res: Response, type: ReportType, title: string) {
    const data = await fetchReportData(type) as Record<string, unknown>[];
    const doc = new PDFDocument({ margin: 50 });
    const filename = `DGP_${type}_report_${Date.now()}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    doc.pipe(res);

    doc.fontSize(18).text('Tirap District Grievance Redressal Portal', { align: 'center' });
    doc.fontSize(14).text(title, { align: 'center' });
    doc.moveDown();
    doc.fontSize(10).text(`Generated: ${new Date().toLocaleString()}`, { align: 'right' });
    doc.moveDown();

    if (data.length === 0) {
      doc.text('No data available for this report.');
    } else {
      const keys = Object.keys(data[0]);
      data.forEach((row, i) => {
        doc.fontSize(10).text(`--- Record ${i + 1} ---`);
        keys.forEach((key) => {
          doc.text(`${key}: ${row[key] ?? ''}`);
        });
        doc.moveDown(0.5);
      });
    }

    doc.end();
  },

  async generateExcel(res: Response, type: ReportType, title: string) {
    const data = await fetchReportData(type) as Record<string, unknown>[];
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet(title);

    if (data.length > 0) {
      const keys = Object.keys(data[0]);
      sheet.columns = keys.map((key) => ({ header: key, key, width: 20 }));
      data.forEach((row) => sheet.addRow(row));
    }

    const filename = `DGP_${type}_report_${Date.now()}.xlsx`;
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    await workbook.xlsx.write(res);
  },
};
