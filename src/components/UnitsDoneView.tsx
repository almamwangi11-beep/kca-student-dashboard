import React, { useState, useMemo } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { CompletedUnit } from '../types/database';
import {
  Award,
  CheckCircle2,
  GraduationCap,
  Plus,
  Printer,
  Search,
  Trash2,
  X,
  Calendar,
  BookOpen
} from 'lucide-react';

const GRADE_POINTS: Record<CompletedUnit['Grade'], number> = {
  'A': 4.0,
  'A-': 3.7,
  'B+': 3.3,
  'B': 3.0,
  'B-': 2.7,
  'C+': 2.3,
  'C': 2.0,
  'D': 1.0
};

export const UnitsDoneView: React.FC = () => {
  const {
    currentStudent,
    studentCompletedUnits,
    enrolledCourses,
    addCompletedUnit,
    removeCompletedUnit
  } = useDashboard();

  const [selectedYear, setSelectedYear] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Add Past Unit Done form state
  const [unitCode, setUnitCode] = useState('');
  const [unitName, setUnitName] = useState('');
  const [academicYear, setAcademicYear] = useState('2025/2026');
  const [semesterCompleted, setSemesterCompleted] = useState('Sep-Dec 2025');
  const [credits, setCredits] = useState(3);
  const [score, setScore] = useState(78);
  const [grade, setGrade] = useState<CompletedUnit['Grade']>('A-');
  const [lecturerName, setLecturerName] = useState('');

  const academicYears = useMemo(() => {
    const years = Array.from(new Set(studentCompletedUnits.map(u => u.AcademicYear)));
    return years.sort((a, b) => b.localeCompare(a));
  }, [studentCompletedUnits]);

  const filteredUnits = useMemo(() => {
    return studentCompletedUnits.filter(u => {
      if (selectedYear !== 'All' && u.AcademicYear !== selectedYear) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          u.UnitCode.toLowerCase().includes(q) ||
          u.UnitName.toLowerCase().includes(q) ||
          u.SemesterCompleted.toLowerCase().includes(q) ||
          u.LecturerName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [studentCompletedUnits, selectedYear, searchQuery]);

  // Group filtered units by AcademicYear + SemesterCompleted (newest first)
  const groupedSemesters = useMemo(() => {
    const groups = new Map<string, { academicYear: string; semester: string; items: CompletedUnit[] }>();

    const sorted = [...filteredUnits].sort((a, b) => {
      if (a.AcademicYear !== b.AcademicYear) return b.AcademicYear.localeCompare(a.AcademicYear);
      return a.UnitCode.localeCompare(b.UnitCode);
    });

    sorted.forEach(item => {
      const key = `${item.AcademicYear}__${item.SemesterCompleted}`;
      if (!groups.has(key)) {
        groups.set(key, {
          academicYear: item.AcademicYear,
          semester: item.SemesterCompleted,
          items: []
        });
      }
      groups.get(key)!.items.push(item);
    });

    return Array.from(groups.values());
  }, [filteredUnits]);

  // Cumulative stats across all completed units
  const totalCreditsDone = studentCompletedUnits.reduce((sum, u) => sum + u.Credits, 0);
  const meanScore = studentCompletedUnits.length
    ? Math.round(studentCompletedUnits.reduce((sum, u) => sum + u.Score, 0) / studentCompletedUnits.length)
    : 0;
  const cumulativeGpa = useMemo(() => {
    if (totalCreditsDone === 0) return '0.00';
    const weightedPoints = studentCompletedUnits.reduce(
      (sum, u) => sum + (GRADE_POINTS[u.Grade] ?? 3.0) * u.Credits,
      0
    );
    return (weightedPoints / totalCreditsDone).toFixed(2);
  }, [studentCompletedUnits, totalCreditsDone]);

  const totalProgrammeUnits = 20;
  const progressPct = Math.min(100, Math.round((studentCompletedUnits.length / totalProgrammeUnits) * 100));

  const handleScoreChange = (val: number) => {
    const clamped = Math.max(0, Math.min(100, val));
    setScore(clamped);
    if (clamped >= 80) setGrade('A');
    else if (clamped >= 75) setGrade('A-');
    else if (clamped >= 70) setGrade('B+');
    else if (clamped >= 65) setGrade('B');
    else if (clamped >= 60) setGrade('B-');
    else if (clamped >= 55) setGrade('C+');
    else if (clamped >= 50) setGrade('C');
    else setGrade('D');
  };

  const handleAddUnitDone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!unitCode.trim() || !unitName.trim()) return;

    addCompletedUnit({
      UnitCode: unitCode.trim().toUpperCase(),
      UnitName: unitName.trim(),
      SemesterCompleted: semesterCompleted.trim() || 'Sep-Dec 2025',
      AcademicYear: academicYear.trim() || '2025/2026',
      Credits: Number(credits) || 3,
      Score: Number(score) || 75,
      Grade: grade,
      LecturerName: lecturerName.trim() || 'KCA Faculty Member',
      Status: 'Passed'
    });

    setUnitCode('');
    setUnitName('');
    setLecturerName('');
    setScore(78);
    setGrade('A-');
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-[#002138] tracking-tight">
            Units Done — Cumulative Academic History
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-2 flex-wrap">
            <span>{currentStudent.Name}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{currentStudent.RegNumber}</span>
            <span aria-hidden="true">·</span>
            <span>All Past Semesters &amp; Academic Years</span>
          </p>
        </div>

        <div className="flex items-center gap-2.5 print:hidden">
          <button
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Printer className="w-3.5 h-3.5 text-slate-500" />
            <span>Print Transcript</span>
          </button>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-3.5 py-2 rounded-lg bg-[#002B49] hover:bg-[#00385F] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 text-amber-400" />
            <span>Add Past Unit</span>
          </button>
        </div>
      </div>

      {/* Academic Progress & Cumulative GPA Overview */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-5 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-900 flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-[#002B49]" />
              <span>Programme Progress ({currentStudent.Programme.split('(')[1]?.replace(')', '') || 'DBIT'})</span>
            </span>
            <span className="font-mono font-bold text-[#002B49]">
              {studentCompletedUnits.length} / {totalProgrammeUnits} Units ({progressPct}%)
            </span>
          </div>

          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden flex">
            <div
              className="bg-emerald-600 h-full transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
            <div
              className="bg-amber-400 h-full transition-all duration-500"
              style={{ width: `${Math.min(100 - progressPct, Math.round((enrolledCourses.length / totalProgrammeUnits) * 100))}%` }}
            />
          </div>

          <div className="flex items-center gap-4 text-[11px] text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-600" />
              Passed &amp; Done ({studentCompletedUnits.length})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              Current Semester ({enrolledCourses.length})
            </span>
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3 lg:border-l border-slate-100 lg:pl-5">
          <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-100">
            <span className="text-[11px] text-emerald-700 font-medium block">Total Units Done</span>
            <span className="text-lg font-extrabold text-emerald-900 font-mono">
              {studentCompletedUnits.length}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-[11px] text-slate-500 font-medium block">Credits Earned</span>
            <span className="text-lg font-extrabold text-[#002B49] font-mono">
              {totalCreditsDone} hrs
            </span>
          </div>
          <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-100">
            <span className="text-[11px] text-amber-800 font-medium block">Mean Score</span>
            <span className="text-lg font-extrabold text-amber-950 font-mono">
              {meanScore}%
            </span>
          </div>
          <div className="p-3 rounded-xl bg-[#002138] text-white">
            <span className="text-[11px] text-amber-300 font-medium block">Cumulative GPA</span>
            <span className="text-lg font-extrabold text-white font-mono">
              {cumulativeGpa} / 4.0
            </span>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 text-xs font-medium overflow-x-auto">
          <button
            onClick={() => setSelectedYear('All')}
            className={`px-3 py-1.5 rounded-md whitespace-nowrap transition-colors ${
              selectedYear === 'All' ? 'bg-white text-[#002138] font-bold shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Academic Years ({studentCompletedUnits.length})
          </button>
          {academicYears.map(yr => (
            <button
              key={yr}
              onClick={() => setSelectedYear(yr)}
              className={`px-3 py-1.5 rounded-md whitespace-nowrap font-mono transition-colors ${
                selectedYear === yr ? 'bg-white text-[#002138] font-bold shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {yr} ({studentCompletedUnits.filter(u => u.AcademicYear === yr).length})
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Filter by unit code, name, lecturer..."
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-hidden focus:ring-2 focus:ring-[#002B49]"
          />
        </div>
      </div>

      {/* Grouped Past Semesters & Academic Years */}
      {groupedSemesters.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-500">
          No completed units match your current filter.
        </div>
      ) : (
        <div className="space-y-5">
          {groupedSemesters.map(group => {
            const semCredits = group.items.reduce((s, u) => s + u.Credits, 0);
            const semAvg = Math.round(group.items.reduce((s, u) => s + u.Score, 0) / group.items.length);

            return (
              <div
                key={`${group.academicYear}-${group.semester}`}
                className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden"
              >
                {/* Semester Banner Header */}
                <div className="bg-slate-50 px-5 py-3.5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <Calendar className="w-4 h-4 text-[#002B49]" />
                    <div>
                      <h3 className="text-sm font-bold text-[#002138]">
                        Academic Year {group.academicYear} · {group.semester}
                      </h3>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-600 font-mono">
                    <span>{group.items.length} Units Passed</span>
                    <span className="text-slate-300" aria-hidden="true">·</span>
                    <span>{semCredits} Credits</span>
                    <span className="text-slate-300" aria-hidden="true">·</span>
                    <span className="font-bold text-emerald-700">Mean: {semAvg}%</span>
                  </div>
                </div>

                {/* Units Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                        <th className="py-2.5 px-5">Unit Code &amp; Title</th>
                        <th className="py-2.5 px-4">Lecturer</th>
                        <th className="py-2.5 px-4 text-center">Credits</th>
                        <th className="py-2.5 px-4 text-center">Score</th>
                        <th className="py-2.5 px-4 text-center">Grade</th>
                        <th className="py-2.5 px-5 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {group.items.map(done => (
                        <tr key={done.CompletedID} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3.5 px-5">
                            <div className="font-mono font-bold text-[#002B49] text-xs">
                              {done.UnitCode}
                            </div>
                            <div className="font-semibold text-slate-900 text-xs sm:text-sm mt-0.5">
                              {done.UnitName}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                            {done.LecturerName}
                          </td>
                          <td className="py-3.5 px-4 text-center font-mono font-semibold text-slate-800">
                            {done.Credits}
                          </td>
                          <td className="py-3.5 px-4 text-center font-mono font-bold text-slate-900">
                            {done.Score}%
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <span className="font-mono font-extrabold text-sm text-[#002B49]">
                              {done.Grade}
                            </span>
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            <div className="inline-flex items-center gap-2 justify-end">
                              <span className="text-emerald-700 font-semibold inline-flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                {done.Status}
                              </span>
                              {done.CompletedID > 1011 && (
                                <button
                                  onClick={() => removeCompletedUnit(done.CompletedID)}
                                  title="Remove custom entry"
                                  className="p-1 text-slate-400 hover:text-red-600 rounded transition-colors print:hidden"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Past Unit Done Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#002B49] text-white px-5 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">Add Past Unit Done</h3>
                <p className="text-[11px] text-amber-300">
                  Record a completed unit from any past semester or academic year
                </p>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/10 text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddUnitDone} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Unit Code *</label>
                  <input
                    type="text"
                    required
                    value={unitCode}
                    onChange={e => setUnitCode(e.target.value)}
                    placeholder="e.g. DBIT 1006"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#002B49] font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Academic Year</label>
                  <input
                    type="text"
                    value={academicYear}
                    onChange={e => setAcademicYear(e.target.value)}
                    placeholder="e.g. 2024/2025"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#002B49] font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Unit Name *</label>
                <input
                  type="text"
                  required
                  value={unitName}
                  onChange={e => setUnitName(e.target.value)}
                  placeholder="e.g. Entrepreneurship & Business Innovation"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#002B49]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Semester Completed</label>
                  <input
                    type="text"
                    value={semesterCompleted}
                    onChange={e => setSemesterCompleted(e.target.value)}
                    placeholder="e.g. May-Aug 2025"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#002B49]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Lecturer Name</label>
                  <input
                    type="text"
                    value={lecturerName}
                    onChange={e => setLecturerName(e.target.value)}
                    placeholder="e.g. Ms. Sharon Anyango"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#002B49]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Credits</label>
                  <input
                    type="number"
                    min={1}
                    max={6}
                    value={credits}
                    onChange={e => setCredits(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#002B49]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Score (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={score}
                    onChange={e => handleScoreChange(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#002B49]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Grade</label>
                  <select
                    value={grade}
                    onChange={e => setGrade(e.target.value as CompletedUnit['Grade'])}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#002B49] bg-white font-bold"
                  >
                    {['A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'D'].map(g => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#002B49] hover:bg-[#00385F] text-white font-bold transition-colors"
                >
                  Save Unit Done
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
