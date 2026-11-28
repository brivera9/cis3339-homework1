const express = require('express');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');
const Student = require('./models/Student');
const Course = require('./models/Course');
const Enrollment = require('./models/Enrollment');

const app = express();
app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
    if (req.url.startsWith('/api/')) {
        req.url = req.url.slice(4);
    }
    next();
});

// Find students by name
app.post('/api/find-student', async (req, res) => {
    try {
        const { name } = req.body;

        if (typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({
                message: 'Student name is required'
            });
        }

        const students = await Student.find({
            name: name.trim()
        });

        if (students.length === 0) {
            return res.status(404).json({
                message: 'Student not found'
            });
        }

        res.status(200).json(students);
    } catch (error) {
        console.error('Error finding student:', error.message);

        res.status(500).json({
            message: 'Failed to find student'
        });
    }
});

// Add a new student
app.post('/api/add-student', async (req, res) => {
    try {
        const { name, id, phone, zip } = req.body;

        // Validate required fields
        const fields = [name, id, phone, zip];

        if (fields.some(field =>
            typeof field !== 'string' || !field.trim()
        )) {
            return res.status(400).json({
                message: 'All student fields are required'
            });
        }

        // Save the student to MongoDB
        const student = await Student.create({
            name,
            id,
            phone,
            zip
        });

        res.status(201).json({
            message: 'Student added successfully',
            student
        });

    } catch (error) {
        // Handle duplicate student IDs
        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Student ID already exists'
            });
        }

        console.error('Error adding student:', error.message);

        res.status(500).json({
            message: 'Failed to add student'
        });
    }
});

// Delete a student and associated enrollments
app.post('/api/delete-student', async (req, res) => {
    try {
        const { id } = req.body;

        if (typeof id !== 'string' || !id.trim()) {
            return res.status(400).json({
                message: 'Student ID is required'
            });
        }

        // Find the student
        const student = await Student.findOne({
            id: id.trim()
        });

        if (!student) {
            return res.status(404).json({
                message: 'Student not found'
            });
        }

        // Delete associated enrollments
        await Enrollment.deleteMany({
            student: student._id
        });

        // Delete the student
        await Student.findByIdAndDelete(student._id);

        res.status(200).json({
            message: 'Student deleted successfully'
        });

    } catch (error) {
        console.error('Error deleting student:', error.message);

        res.status(500).json({
            message: 'Failed to delete student'
        });
    }
});

// Retrieve all students
app.get('/api/students', async (req, res) => {
    try {
        const students = await Student.find().sort({
            name: 1,
            id: 1
        });

        res.status(200).json(students);

    } catch (error) {
        console.error('Error retrieving students:', error.message);

        res.status(500).json({
            message: 'Failed to retrieve students'
        });
    }
});

// Add a new course
app.post('/api/add-course', async (req, res) => {
    try {
        const { courseId, courseName } = req.body;

        const fields = [courseId, courseName];

        // Validate required fields
        if (fields.some(field =>
            typeof field !== 'string' || !field.trim()
        )) {
            return res.status(400).json({
                message: 'All course fields are required'
            });
        }

        // Save the course to MongoDB
        const course = await Course.create({
            courseId,
            courseName
        });

        res.status(201).json({
            message: 'Course added successfully',
            course
        });

    } catch (error) {
        // Handle duplicate course IDs
        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Course ID already exists'
            });
        }

        console.error('Error adding course:', error.message);

        res.status(500).json({
            message: 'Failed to add course'
        });
    }
});

// Retrieve all courses
app.get('/api/courses', async (req, res) => {
    try {
        const courses = await Course.find().sort({
            courseId: 1
        });

        res.status(200).json(courses);

    } catch (error) {
        console.error('Error retrieving courses:', error.message);

        res.status(500).json({
            message: 'Failed to retrieve courses'
        });
    }
});

// Delete a course and associated enrollments
app.post('/api/delete-course', async (req, res) => {
    try {
        const { courseId } = req.body;

        if (typeof courseId !== 'string' || !courseId.trim()) {
            return res.status(400).json({
                message: 'Course ID is required'
            });
        }

        // Find the course
        const course = await Course.findOne({
            courseId: courseId.trim()
        });

        if (!course) {
            return res.status(404).json({
                message: 'Course not found'
            });
        }

        // Delete associated enrollments
        await Enrollment.deleteMany({
            course: course._id
        });

        // Delete the course
        await Course.findByIdAndDelete(course._id);

        res.status(200).json({
            message: 'Course deleted successfully'
        });

    } catch (error) {
        console.error('Error deleting course:', error.message);

        res.status(500).json({
            message: 'Failed to delete course'
        });
    }
});

// Enroll a student in a course
app.post('/api/enroll-student', async (req, res) => {
    try {
        const { studentId, courseId } = req.body;

        const fields = [studentId, courseId];

        // Validate required fields
        if (fields.some(field =>
            typeof field !== 'string' || !field.trim()
        )) {
            return res.status(400).json({
                message: 'Student ID and course ID are required'
            });
        }

        // Verify that the student exists
        const student = await Student.findOne({
            id: studentId.trim()
        });

        if (!student) {
            return res.status(404).json({
                message: 'Student not found'
            });
        }

        // Verify that the course exists
        const course = await Course.findOne({
            courseId: courseId.trim()
        });

        if (!course) {
            return res.status(404).json({
                message: 'Course not found'
            });
        }

        // Create the enrollment
        const enrollment = await Enrollment.create({
            student: student._id,
            course: course._id
        });

        res.status(201).json({
            message: 'Student enrolled successfully',
            enrollment
        });

    } catch (error) {
        // Prevent duplicate enrollments
        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Student is already enrolled in this course'
            });
        }

        console.error('Error enrolling student:', error.message);

        res.status(500).json({
            message: 'Failed to enroll student'
        });
    }
});

// Retrieve students enrolled in a specific course
app.get('/api/enrollments/:courseId', async (req, res) => {
    try {
        const { courseId } = req.params;

        // Verify that the course exists
        const course = await Course.findOne({
            courseId: courseId.trim()
        });

        if (!course) {
            return res.status(404).json({
                message: 'Course not found'
            });
        }

        // Retrieve enrollments and related student information
        const enrollments = await Enrollment.find({
            course: course._id
        }).populate('student');

        // Extract student records
        const students = enrollments
            .map(enrollment => enrollment.student)
            .filter(student => student !== null);

        res.status(200).json(students);

    } catch (error) {
        console.error('Error retrieving enrollments:', error.message);

        res.status(500).json({
            message: 'Failed to retrieve enrolled students'
        });
    }
});

// Serve the compiled Vue application
const frontendPath = path.join(__dirname, '../vue-frontend/dist');

app.use(express.static(frontendPath));

// Support Vue Router page refreshes
app.get(['/', '/courses', '/enrollment'], (req, res) => {
    res.sendFile(path.join(frontendPath, 'index.html'));
});


// Support Vue Router page refreshes
app.get(['/', '/courses', '/enrollment'], (req, res) => {
    res.sendFile(path.join(frontendPath, 'index.html'));
});

// Load environment variables
process.loadEnvFile(path.join(__dirname, '.env'));

const PORT = process.env.PORT || 3000;

mongoose.connect(process.env.MONGODB_URI)
    .then(async () => {
        console.log('Connected to MongoDB successfully');

        // Automatically initialize collections and indexes
        await Promise.all([
            Student.init(),
            Course.init(),
            Enrollment.init()
        ]);

        console.log('Database collections and indexes initialized');

        app.listen(PORT, '127.0.0.1', () => {
            console.log(`Server is running on http://127.0.0.1:${PORT}`);
        });
    })
    .catch((error) => {
        console.error('Database initialization failed:', error.message);
        process.exit(1);
    });
