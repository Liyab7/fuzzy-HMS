const PDFDocument = require('pdfkit');
const logger = require('../utils/logger');

function bufferFromStream(doc) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });
}

/**
 * Generate prescription PDF. Returns { buffer, filename }.
 * prescription: populated with patient, doctor (firstName, lastName, email), medications[]
 */
const generatePrescriptionPDF = async (prescription) => {
  try {
    const doc = new PDFDocument({ margin: 50 });
    const bufferPromise = bufferFromStream(doc);
    const patientName = prescription.patient
      ? [prescription.patient.firstName, prescription.patient.lastName].filter(Boolean).join(' ')
      : 'Patient';
    const doctorName = prescription.doctor
      ? [prescription.doctor.firstName, prescription.doctor.lastName].filter(Boolean).join(' ')
      : 'Doctor';

    doc.fontSize(18).text('Prescription', { align: 'center' });
    doc.moveDown();
    doc.fontSize(10);
    doc.text(`Date: ${prescription.createdAt ? new Date(prescription.createdAt).toLocaleDateString() : 'N/A'}`);
    doc.text(`Patient: ${patientName}`);
    doc.text(`Prescribing Doctor: ${doctorName}`);
    doc.moveDown();

    doc.fontSize(12).text('Medications', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(10);

    const meds = prescription.medications || [];
    if (meds.length === 0) {
      doc.text('No medications listed.');
    } else {
      meds.forEach((m, i) => {
        doc.text(`${i + 1}. ${m.name || 'N/A'}`);
        doc.text(`   Dosage: ${m.dosage || 'N/A'} | Frequency: ${m.frequency || 'N/A'} | Duration: ${m.duration || 'N/A'}`);
        if (m.instructions) doc.text(`   Instructions: ${m.instructions}`);
        doc.moveDown(0.5);
      });
    }

    if (prescription.notes) {
      doc.moveDown();
      doc.text('Notes: ' + prescription.notes);
    }

    doc.end();
    const buffer = await bufferPromise;
    const filename = `prescription-${prescription._id}.pdf`;
    return { success: true, buffer, filename };
  } catch (err) {
    logger.error('Prescription PDF error');
    return { success: false, buffer: null, filename: null };
  }
};

/**
 * Generate lab result PDF. Returns { buffer, filename }.
 * labResult: populated with request, results[], performedBy
 */
const generateLabResultPDF = async (labResult) => {
  try {
    const doc = new PDFDocument({ margin: 50 });
    const bufferPromise = bufferFromStream(doc);
    const req = labResult.request;
    const patientName = req?.patient
      ? [req.patient.firstName, req.patient.lastName].filter(Boolean).join(' ')
      : 'Patient';
    const performerName = labResult.performedBy
      ? [labResult.performedBy.firstName, labResult.performedBy.lastName].filter(Boolean).join(' ')
      : 'N/A';

    doc.fontSize(18).text('Lab Result Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(10);
    doc.text(`Report Date: ${labResult.completedAt ? new Date(labResult.completedAt).toLocaleDateString() : new Date().toLocaleDateString()}`);
    doc.text(`Patient: ${patientName}`);
    doc.text(`Performed By: ${performerName}`);
    if (labResult.approvedBy) {
      const a = labResult.approvedBy;
      doc.text(`Approved By: ${a.firstName || ''} ${a.lastName || ''}`);
    }
    doc.moveDown();

    doc.fontSize(12).text('Results', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(10);

    const results = labResult.results || [];
    if (results.length === 0) {
      doc.text('No results entered.');
    } else {
      results.forEach((r, i) => {
        doc.text(`${i + 1}. ${r.testName || 'Test'}: ${r.value ?? 'N/A'} ${r.unit || ''} ${r.referenceRange ? `(Ref: ${r.referenceRange})` : ''} ${r.status ? `[${r.status}]` : ''}`);
        if (r.notes) doc.text(`   ${r.notes}`);
        doc.moveDown(0.5);
      });
    }

    if (labResult.notes) {
      doc.moveDown();
      doc.text('Notes: ' + labResult.notes);
    }

    doc.end();
    const buffer = await bufferPromise;
    const filename = `lab-result-${labResult._id}.pdf`;
    return { success: true, buffer, filename };
  } catch (err) {
    logger.error('Lab result PDF error');
    return { success: false, buffer: null, filename: null };
  }
};

module.exports = { generatePrescriptionPDF, generateLabResultPDF };
