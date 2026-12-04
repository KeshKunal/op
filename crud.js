
// ============================================================
// 1. IMPORT PACKAGES
// ============================================================

const express = require('express');
const { MongoClient } = require('mongodb');
const path = require('path');

// ============================================================
// 2. CREATE EXPRESS APP AND SELECT PORT
// ============================================================

const app = express();
const port = Number(process.env.HOSTABLE_PORT_1) || 3000;

// ============================================================
// 3. MIDDLEWARE
// ============================================================

app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ============================================================
// 4. CONNECT TO MONGODB
// ============================================================

const client = new MongoClient(process.env.MONGODB_URI);

let db;

async function startServer() {
    try {
        await client.connect();
        console.log('Connected to MongoDB');

        db = client.db();

        // ====================================================
        // 5. REUSABLE CRUD FUNCTION
        // ====================================================

        function registerCrudRoutes(config) {

            const collection = db.collection(config.collection);
            const basePath = config.basePath;
            const idField = config.idField;
            const requiredFields = config.required;
            const numericFields = config.numeric || [];

            // =================================================
            // 5A. CREATE - POST
            // =================================================

            app.post(basePath, async (req, res, next) => {
                try {
                    const record = {};

                    for (const field of config.fields) {
                        if (req.body[field] !== undefined) {
                            record[field] = req.body[field];
                        }
                    }

                    // Validate required fields
                    for (const field of requiredFields) {
                        if (
                            record[field] === undefined ||
                            record[field] === null ||
                            record[field] === ''
                        ) {
                            return res.status(400).json({
                                error: `Enter ${field}`
                            });
                        }
                    }

                    // Convert string values into numbers
                    for (const field of numericFields) {
                        if (record[field] !== undefined) {
                            record[field] = Number(record[field]);

                            if (!Number.isFinite(record[field])) {
                                return res.status(400).json({
                                    error: `${field} must be a valid number`
                                });
                            }
                        }
                    }

                    // Insert into MongoDB
                    await collection.insertOne(record);

                    res.status(201).json(record);

                } catch (error) {
                    next(error);
                }
            });

            // =================================================
            // 5B. READ ALL - GET
            // =================================================

            app.get(basePath, async (req, res, next) => {
                try {
                    const records = await collection.find({}).toArray();

                    res.json(records);

                } catch (error) {
                    next(error);
                }
            });

            // =================================================
            // 5C. READ ONE - GET BY ID
            // =================================================

            app.get(`${basePath}/:${idField}`, async (req, res, next) => {
                try {
                    const condition = {
                        [idField]: req.params[idField]
                    };

                    const record = await collection.findOne(condition);

                    if (!record) {
                        return res.status(404).json({
                            error: 'Record not found'
                        });
                    }

                    res.json(record);

                } catch (error) {
                    next(error);
                }
            });

            // =================================================
            // 5D. UPDATE - PUT
            // =================================================

            app.put(`${basePath}/:${idField}`, async (req, res, next) => {
                try {
                    const condition = {
                        [idField]: req.params[idField]
                    };

                    const changes = {};

                    for (const field of config.fields) {
                        if (
                            field !== idField &&
                            req.body[field] !== undefined
                        ) {
                            changes[field] = req.body[field];
                        }
                    }

                    // Convert numeric fields
                    for (const field of numericFields) {
                        if (changes[field] !== undefined) {
                            changes[field] = Number(changes[field]);

                            if (!Number.isFinite(changes[field])) {
                                return res.status(400).json({
                                    error: `${field} must be a valid number`
                                });
                            }
                        }
                    }

                    if (Object.keys(changes).length === 0) {
                        return res.status(400).json({
                            error: 'Provide at least one field to update'
                        });
                    }

                    const result = await collection.updateOne(
                        condition,
                        { $set: changes }
                    );

                    if (result.matchedCount === 0) {
                        return res.status(404).json({
                            error: 'Record not found'
                        });
                    }

                    res.json({
                        message: 'Record updated successfully',
                        updatedFields: changes
                    });

                } catch (error) {
                    next(error);
                }
            });

            // =================================================
            // 5E. DELETE
            // =================================================

            app.delete(`${basePath}/:${idField}`, async (req, res, next) => {
                try {
                    const condition = {
                        [idField]: req.params[idField]
                    };

                    const result = await collection.deleteOne(condition);

                    if (result.deletedCount === 0) {
                        return res.status(404).json({
                            error: 'Record not found'
                        });
                    }

                    res.json({
                        message: 'Record deleted successfully',
                        deleted: req.params[idField]
                    });

                } catch (error) {
                    next(error);
                }
            });
        }

        // ====================================================
        // 6. QUESTION 1 - EXAM ELIGIBILITY RECORD
        // ====================================================

        registerCrudRoutes({
            basePath: '/exam-records',
            collection: 'examRecords',
            idField: 'usn',

            fields: [
                'usn',
                'name',
                'attendance',
                'internalMarks',
                'eligible'
            ],

            required: ['usn', 'name'],

            numeric: ['attendance', 'internalMarks']
        });

        // ====================================================
        // 7. QUESTION 2 - CSE 6TH SEM STUDENT
        // ====================================================

        registerCrudRoutes({
            basePath: '/cse-students',
            collection: 'cseStudents',
            idField: 'usn',

            fields: [
                'usn',
                'name',
                'branch',
                'semester',
                'cgpa'
            ],

            required: ['usn', 'name'],

            numeric: ['semester', 'cgpa']
        });

        // ====================================================
        // 8. QUESTION 3 - CANTEEN ORDER TRACKER
        // ====================================================

        registerCrudRoutes({
            basePath: '/canteen-orders',
            collection: 'canteenOrders',
            idField: 'orderId',

            fields: [
                'orderId',
                'studentName',
                'item',
                'quantity',
                'totalPrice',
                'status'
            ],

            required: ['orderId', 'studentName', 'item'],

            numeric: ['quantity', 'totalPrice']
        });

        // ====================================================
        // 9. QUESTION 4 - LOST AND FOUND REGISTER
        // ====================================================

        registerCrudRoutes({
            basePath: '/lost-found',
            collection: 'lostFound',
            idField: 'reportId',

            fields: [
                'reportId',
                'itemName',
                'description',
                'location',
                'status',
                'ownerName'
            ],

            required: ['reportId', 'itemName'],

            numeric: []
        });

        // ====================================================
        // 10. QUESTION 5 - STUDENT STARTUP IDEA PORTAL
        // ====================================================

        registerCrudRoutes({
            basePath: '/startup-ideas',
            collection: 'startupIdeas',
            idField: 'ideaId',

            fields: [
                'ideaId',
                'studentName',
                'title',
                'description',
                'category',
                'status'
            ],

            required: ['ideaId', 'studentName', 'title'],

            numeric: []
        });

        // ====================================================
        // 11. START SERVER
        // ====================================================

        app.listen(port, () => {
            console.log('Server listening on port ' + port);
        });

    } catch (error) {
        console.error('Could not start the application:', error.message);
        process.exit(1);
    }
}

// ============================================================
// 12. ERROR HANDLING
// ============================================================

app.use((error, req, res, next) => {
    console.error(error);

    res.status(500).json({
        error: 'Internal server error'
    });
});

// Start application
startServer();

// ============================================================
// 13. MONGODB QUERY CHEAT SHEET
// ============================================================

// CREATE
// await collection.insertOne(record);

// READ ALL
// await collection.find({}).toArray();

// READ ONE
// await collection.findOne({ usn: req.params.usn });

// FILTER
// await collection.find({
//     marks: { $gt: 80 }
// }).toArray();

// LESS THAN
// { marks: { $lt: 40 } }

// GREATER THAN
// { marks: { $gt: 80 } }

// UPDATE
// await collection.updateOne(
//     { usn: req.params.usn },
//     { $set: { cgpa: Number(req.body.cgpa) } }
// );

// DELETE
// await collection.deleteOne({
//     usn: req.params.usn
// });

// ============================================================
// 14. IMPORTANT EXAM REMINDERS
// ============================================================

// app.post()       = CREATE
// app.get()        = READ
// app.put()        = UPDATE
// app.delete()     = DELETE
//
// req.body         = Form / JSON data
// req.params       = URL parameters
// req.query        = Query parameters
//
// insertOne()      = Insert one document
// find({})         = Find all documents
// findOne()        = Find one document
// toArray()        = Convert cursor into array
// updateOne()      = Update one document
// deleteOne()      = Delete one document
//
// $set             = Update selected fields
// $lt              = Less than
// $gt              = Greater than
// $lte             = Less than or equal to
// $gte             = Greater than or equal to
