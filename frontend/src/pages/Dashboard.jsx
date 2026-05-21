import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useStudents, useDeleteStudent, useUpdateGrade } from '../hooks/useStudents';
import { useAuth } from '../context/AuthContext';
import ConfirmModal from '../components/ConfirmModal';

export default function Dashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [editingGrade, setEditingGrade] = useState(null);
  const [gradeValue, setGradeValue] = useState('');

  const { data, isLoading, error } = useStudents(search);
  const deleteMutation = useDeleteStudent();
  const updateGradeMutation = useUpdateGrade();

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await deleteMutation.mutateAsync(deleteTarget);
    setDeleteTarget(null);
  };

  const handleGradeSubmit = async (id) => {
    await updateGradeMutation.mutateAsync({ id, grade: gradeValue === '' ? null : Number(gradeValue) });
    setEditingGrade(null);
    setGradeValue('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{t('app.dashboard')}</h1>
        <div className="flex gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('app.search')}
            className="w-full sm:w-72 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>
      </div>

      {isLoading && (
        <div className="text-center py-12 text-gray-500">{t('app.loading')}</div>
      )}

      {error && (
        <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg mb-4">{t('app.error')}</div>
      )}

      {!isLoading && !error && data?.students?.length === 0 && (
        <div className="text-center py-12 text-gray-400">{t('app.noStudents')}</div>
      )}

      {!isLoading && !error && data?.students?.length > 0 && (
        <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-gray-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-start px-4 py-3 font-semibold text-gray-700">{t('student.firstName')}</th>
                <th className="text-start px-4 py-3 font-semibold text-gray-700">{t('student.lastName')}</th>
                <th className="text-start px-4 py-3 font-semibold text-gray-700">{t('student.email')}</th>
                <th className="text-start px-4 py-3 font-semibold text-gray-700">{t('student.class')}</th>
                <th className="text-start px-4 py-3 font-semibold text-gray-700">{t('student.grade')}</th>
                <th className="text-end px-4 py-3 font-semibold text-gray-700">{t('student.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.students.map((student) => (
                <tr key={student._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-gray-900">{student.firstName}</td>
                  <td className="px-4 py-3 text-gray-900">{student.lastName}</td>
                  <td className="px-4 py-3 text-gray-600">{student.email}</td>
                  <td className="px-4 py-3">
                    <span className="bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded-full text-xs font-medium">
                      {student.class}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {editingGrade === student._id ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={gradeValue}
                          onChange={(e) => setGradeValue(e.target.value)}
                          className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                          autoFocus
                        />
                        <button
                          onClick={() => handleGradeSubmit(student._id)}
                          className="text-green-600 hover:text-green-800 text-xs font-medium"
                        >
                          {t('app.save')}
                        </button>
                        <button
                          onClick={() => setEditingGrade(null)}
                          className="text-gray-400 hover:text-gray-600 text-xs"
                        >
                          {t('app.cancel')}
                        </button>
                      </div>
                    ) : (
                      <span className={`font-medium ${student.grade !== null && student.grade < 50 ? 'text-red-600' : 'text-gray-900'}`}>
                        {student.grade !== null ? student.grade : '--'}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      {(user.role === 'admin' || user.role === 'teacher') && (
                        <button
                          onClick={() => {
                            setEditingGrade(student._id);
                            setGradeValue(student.grade !== null ? String(student.grade) : '');
                          }}
                          className="text-blue-600 hover:text-blue-800 text-xs font-medium"
                        >
                          {t('student.editGrade')}
                        </button>
                      )}
                      {user.role === 'admin' && (
                        <>
                          <Link
                            to={`/students/edit/${student._id}`}
                            className="text-indigo-600 hover:text-indigo-800 text-xs font-medium"
                          >
                            {t('app.editStudent')}
                          </Link>
                          <button
                            onClick={() => setDeleteTarget(student._id)}
                            className="text-red-600 hover:text-red-800 text-xs font-medium"
                          >
                            {t('app.deleteStudent')}
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={deleteTarget !== null}
        title={t('app.deleteStudent')}
        message={t('app.confirmDelete')}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
