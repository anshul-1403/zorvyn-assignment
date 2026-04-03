const recordsService = require("./records.service");
const { sendSuccess } = require("../../utils/ApiResponse");

function getAllRecords(req, res, next) {
  try {
    const { records, meta } = recordsService.getAllRecords(req.query);
    return sendSuccess(res, {
      data: records,
      meta,
      message: `Retrieved ${records.length} record(s).`,
    });
  } catch (err) { next(err); }
}

function getRecordById(req, res, next) {
  try {
    const record = recordsService.getRecordById(req.params.id);
    return sendSuccess(res, { data: record, message: "Record retrieved successfully." });
  } catch (err) { next(err); }
}

function createRecord(req, res, next) {
  try {
    const record = recordsService.createRecord(req.body, req.user.id);
    return sendSuccess(res, { data: record, message: "Financial record created successfully.", status: 201 });
  } catch (err) { next(err); }
}

function updateRecord(req, res, next) {
  try {
    const record = recordsService.updateRecord(req.params.id, req.body);
    return sendSuccess(res, { data: record, message: "Financial record updated successfully." });
  } catch (err) { next(err); }
}

function deleteRecord(req, res, next) {
  try {
    recordsService.deleteRecord(req.params.id);
    return sendSuccess(res, { message: "Financial record deleted successfully." });
  } catch (err) { next(err); }
}

module.exports = { getAllRecords, getRecordById, createRecord, updateRecord, deleteRecord };
