import Student from '../models/Student.js';
import { createStudentSchema, updateStudentSchema, updateGradeSchema } from '../validators/studentValidator.js';

export const getStudents = async (req, res, next) => {
  try {
    const { search, class: className, page = 1, limit = 20 } = req.query;
    const query = {};
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    if (className) {
      query.class = className;
    }
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const students = await Student.find(query).skip(skip).limit(parseInt(limit)).sort({ createdAt: -1 });
    const total = await Student.countDocuments(query);
    res.json({ students, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (error) {
    next(error);
  }
};

export const getStudent = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json({ student });
  } catch (error) {
    next(error);
  }
};

export const createStudent = async (req, res, next) => {
  try {
    const data = createStudentSchema.parse(req.body);
    const student = await Student.create(data);
    res.status(201).json({ student });
  } catch (error) {
    next(error);
  }
};

export const updateStudent = async (req, res, next) => {
  try {
    const data = updateStudentSchema.parse(req.body);
    const student = await Student.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json({ student });
  } catch (error) {
    next(error);
  }
};

export const updateGrade = async (req, res, next) => {
  try {
    const data = updateGradeSchema.parse(req.body);
    const student = await Student.findByIdAndUpdate(req.params.id, { grade: data.grade }, {
      new: true,
      runValidators: true,
    });
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json({ student });
  } catch (error) {
    next(error);
  }
};

export const deleteStudent = async (req, res, next) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    next(error);
  }
};
