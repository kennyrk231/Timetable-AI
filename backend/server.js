const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// DB CONNECTION
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '1970',
    database: 'schedulai'
});

db.connect(err => {
    if (err) throw err;
    console.log('MySQL Connected...');
});
app.post('/add-timetable', (req, res) => {
    const { course_id, faculty_id, slot_id, day } = req.body;

    const sql = `
        INSERT INTO timetable (course_id, faculty_id, slot_id, day)
        VALUES (?, ?, ?, ?)
    `;

    db.query(sql, [course_id, faculty_id, slot_id, day], (err, result) => {

        // ✅ HANDLE ERROR HERE
        if (err) {
            console.log(err); // for debugging

            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).send("Slot already occupied!");
            }

            return res.status(500).send("Database error");
        }

        // ✅ SUCCESS
        res.send("Timetable added successfully");
    });
});
app.get('/courses', (req, res) => {
    const sql = "SELECT * FROM courses";

    db.query(sql, (err, result) => {
        if (err) return res.status(500).send(err);
        res.json(result);
    });
});
app.get('/faculty', (req, res) => {
    db.query("SELECT * FROM faculty", (err, result) => {
        if (err) return res.status(500).send(err);
        res.json(result);
    });
});
app.get('/slots', (req, res) => {
    db.query("SELECT * FROM slots", (err, result) => {
        if (err) return res.status(500).send(err);
        res.json(result);
    });
});
app.get('/timetable', (req, res) => {
    const sql = `
        SELECT t.*, c.course_name, f.faculty_name, s.slot_name
        FROM timetable t
        JOIN courses c ON t.course_id = c.course_id
        JOIN faculty f ON t.faculty_id = f.faculty_id
        JOIN slots s ON t.slot_id = s.slot_id
    `;

    db.query(sql, (err, result) => {
        if (err) return res.status(500).send(err);
        res.json(result);
    });
});
app.post('/auto-generate', (req, res) => {
    // get all data from DB
    const coursesQuery = "SELECT * FROM courses";
    const facultyQuery = "SELECT * FROM faculty";
    const slotsQuery = "SELECT * FROM slots";

    db.query(coursesQuery, (err, courses) => {
        if (err) return res.status(500).send(err);

        db.query(facultyQuery, (err, faculty) => {
            if (err) return res.status(500).send(err);

            db.query(slotsQuery, (err, slots) => {
                if (err) return res.status(500).send(err);

                let timetableEntries = [];

                courses.forEach(course => {
                    // pick random slot
                    const randomSlot = slots[Math.floor(Math.random() * slots.length)];

                    // pick random faculty
                    const randomFaculty = faculty[Math.floor(Math.random() * faculty.length)];

                    timetableEntries.push([
                        course.course_id,
                        randomFaculty.faculty_id,
                        randomSlot.slot_id,
                        randomSlot.day
                    ]);
                });

                // insert all into DB
                const insertQuery = `
                    INSERT INTO timetable (course_id, faculty_id, slot_id, day)
                    VALUES ?
                `;

                db.query(insertQuery, [timetableEntries], (err, result) => {
                    if (err) return res.status(500).send(err);

                    res.send("Auto timetable generated!");
                });
            });
        });
    });
});
app.delete('/clear-timetable', (req, res) => {
    db.query("DELETE FROM timetable", (err) => {
        if (err) return res.status(500).send(err);
        res.send("Database cleared");
    });
});
app.listen(3000, () => {
    console.log("Server running on port 3000");
});
