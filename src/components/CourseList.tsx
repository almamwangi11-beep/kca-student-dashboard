import React, { useState, useEffect } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { CompletedUnit, EnrolledCourseWithDetails } from '../types/database';
import {
  User,
  MapPin,
  CheckCircle,
  Clock,
  X,
  ExternalLink,
  Award,
  CheckCircle2,
  Plus,
  Trash2,
  GraduationCap
} from 'lucide-react';

interface CourseListProps {
  onSelectUnitAssignments?: (unitCode: string) => void;
  initialView?: 'current' | 'done' | 'all';
}

export const CourseList: React.FC<CourseListProps> = ({
  onSelectUnitAssignments,
  initialView = 'all'
}) => {
  const {
    enrolledCourses,
    studentCompletedUnits,
    currentStudent,
    addCompletedUnit,
    removeCompletedUnit
  } = useDashboard();

  const [selectedCourse, setSelectedCourse] = useState<EnrolledCourseWithDetails | null>(null);
  const [unitView, setUnitView] = useState<'all' | 'current' | 'done'>(initialView);
  const [isAddDoneOpen, setIsAddDoneOpen] = useState(false);

  useEffect(() => {
    setUnitView(initialView);
  }, [initialView]);

  // Add Unit Done form state
  const [unitCode, setUnitCode] = useState('');
  const [unitName, setUnitName] = useState('');
  const [semesterCompleted, setSemesterCompleted] = useState('Sep-Dec 2025');
  const [academicYear, setAcademicYear] = useState('2025/2026');
  const [credits, setCredits] = useState(3);
  const [score, setScore] = useState(78);
  const [grade, setGrade] = useState<CompletedUnit['Grade']>('A-');
  const [lecturerName, setLecturerName] = useState('');

  const handleScoreChange = (val: number) => {
    const clamped = Math.max(0, Math.min(100, val));
    setScore(clamped);
    if (clamped >= 70) {
      if (clamped >= 80) setGrade('A');
      else if (clamped >= 75) setGrade('A-');
      else setGrade('B+');
    } else if (clamped >= 60) {
      if (clamped >= 65) setGrade('B');
      else setGrade('B-');
    } else if (clamped >= 50) {
      if (clamped >= 55) setGrade('C+');
      else setGrade('C');
    } else {
      setGrade('D');
    }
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
    setIsAddDoneOpen(false);
  };

  const totalCurrentCredits = enrolledCourses.reduce((sum, c) => sum + c.unit.Credits, 0);
  const totalDoneCredits = studentCompletedUnits.reduce((sum, c) => sum + c.Credits, 0);
  const averageDoneScore = studentCompletedUnits.length
    ? Math.round(studentCompletedUnits.reduce((sum, c) => sum + c.Score, 0) / studentCompletedUnits.length)
    : 0;
  const totalProgrammeUnits = 20;
  const totalTrackedUnits = studentCompletedUnits.length + enrolledCourses.length;
  const programmeProgressPct = Math.min(100, Math.round((studentCompletedUnits.length / totalProgrammeUnits) * 100));

  return (
    <div className="space-y-6">
      {/* Module Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-[#002138] tracking-tight">
            Academic Units &amp; Programme Progress
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-2 flex-wrap">
            <span>{currentStudent.Name}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{currentStudent.RegNumber}</span>
            <span aria-hidden="true">·</span>
            <span>{currentStudent.Programme}</span>
          </p>
        </div>

        {/* Segmented Filter Control & Add Unit Done Action */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 text-xs font-medium">
            <button
              onClick={() => setUnitView('all')}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                unitView === 'all' ? 'bg-white text-[#002138] font-bold shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({totalTrackedUnits})
            </button>
            <button
              onClick={() => setUnitView('current')}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                unitView === 'current' ? 'bg-white text-[#002138] font-bold shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              In Progress ({enrolledCourses.length})
            </button>
            <button
              onClick={() => setUnitView('done')}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                unitView === 'done' ? 'bg-white text-emerald-700 font-bold shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Units Done ({studentCompletedUnits.length})
            </button>
          </div>

          <button
            onClick={() => {
              setUnitView('done');
              setIsAddDoneOpen(true);
            }}
            className="px-3.5 py-2 rounded-lg bg-[#002B49] hover:bg-[#00385F] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 text-amber-400" />
            <span>Add Unit Done</span>
          </button>
        </div>
      </div>

      {/* Programme Completion Summary Strip */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-800 flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-[#002B49]" />
              DBIT Curriculum Completion
            </span>
            <span className="font-mono font-bold text-[#002B49]">
              {studentCompletedUnits.length} / {totalProgrammeUnits} Units ({programmeProgressPct}%)
            </span>
          </div>
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden flex">
            <div
              className="bg-emerald-600 h-full transition-all duration-500"
              style={{ width: `${programmeProgressPct}%` }}
              title={`${studentCompletedUnits.length} Units Done`}
            />
            <div
              className="bg-amber-400 h-full transition-all duration-500"
              style={{ width: `${Math.min(100 - programmeProgressPct, Math.round((enrolledCourses.length / totalProgrammeUnits) * 100))}%` }}
              title={`${enrolledCourses.length} Current Semester Units`}
            />
          </div>
          <div className="flex items-center gap-4 text-[11px] text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-600" />
              Completed ({studentCompletedUnits.length})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              Active This Semester ({enrolledCourses.length})
            </span>
          </div>
        </div>

        <div className="md:col-span-7 grid grid-cols-3 gap-3 md:border-l border-slate-100 md:pl-5 text-center sm:text-left">
          <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-100">
            <span className="text-[11px] text-emerald-700 font-medium block">Units Done</span>
            <span className="text-base sm:text-lg font-extrabold text-emerald-900 font-mono">
              {studentCompletedUnits.length} Units
            </span>
            <span className="text-[10px] text-emerald-700 block font-mono">{totalDoneCredits} Credits Earned</span>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-[11px] text-slate-500 font-medium block">Active Units</span>
            <span className="text-base sm:text-lg font-extrabold text-[#002B49] font-mono">
              {enrolledCourses.length} Units
            </span>
            <span className="text-[10px] text-slate-500 block font-mono">{totalCurrentCredits} Credits Active</span>
          </div>

          <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-100">
            <span className="text-[11px] text-amber-800 font-medium block">Mean Score (Done)</span>
            <span className="text-base sm:text-lg font-extrabold text-amber-950 font-mono">
              {averageDoneScore}%
            </span>
            <span className="text-[10px] text-amber-800 block font-medium">Distinction Track</span>
          </div>
        </div>
      </div>

      {/* SECTION 1: CURRENT SEMESTER UNITS */}
      {(unitView === 'all' || unitView === 'current') && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Current Semester Units — {enrolledCourses[0]?.enrollment.Semester || 'Jan–Apr 2026'}
              </h3>
              <p className="text-xs text-slate-500">
                Active timetable units, faculty assignments, and coursework status
              </p>
            </div>
            <span className="text-xs font-mono text-slate-500">
              {enrolledCourses.length} units · {totalCurrentCredits} credits
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {enrolledCourses.map(item => {
              const { unit, lecturer, room, pendingAssignments, nextSession } = item;

              return (
                <div
                  key={unit.UnitCode}
                  className="bg-white rounded-xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between overflow-hidden group"
                >
                  <div
                    className="h-1.5 w-full"
                    style={{ backgroundColor: unit.Color }}
                  />

                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5 text-xs">
                        <span
                          className="font-mono font-bold tracking-tight"
                          style={{ color: unit.Color }}
                        >
                          {unit.UnitCode}
                        </span>
                        <span className="text-slate-500 font-mono">
                          {unit.Credits} Credits
                        </span>
                      </div>

                      <h4 className="text-base font-bold text-slate-900 group-hover:text-[#002B49] transition-colors leading-snug">
                        {unit.UnitName}
                      </h4>

                      <p className="text-xs text-slate-500 line-clamp-2 mt-1">
                        {unit.Description}
                      </p>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
                      <div className="flex items-center gap-2">
                        <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="font-medium text-slate-800">{lecturer.Name}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="text-slate-700">{room.RoomName}</span>
                        <span className="text-slate-400">· {room.Location.split('-')[1]?.trim() || room.Location}</span>
                      </div>

                      {nextSession && (
                        <div className="flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="text-slate-600">
                            {nextSession.DayOfWeek} {nextSession.StartTime}–{nextSession.EndTime} ({nextSession.SessionType})
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <div>
                        {pendingAssignments > 0 ? (
                          <span className="text-amber-700 font-semibold flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                            {pendingAssignments} task{pendingAssignments > 1 ? 's' : ''} pending
                          </span>
                        ) : (
                          <span className="text-emerald-700 font-medium flex items-center gap-1">
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                            All submitted
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelectedCourse(item)}
                          className="px-2.5 py-1 text-xs font-semibold text-[#002B49] hover:bg-slate-100 rounded transition-colors"
                        >
                          Details
                        </button>
                        {onSelectUnitAssignments && (
                          <button
                            onClick={() => onSelectUnitAssignments(unit.UnitCode)}
                            className="px-2.5 py-1 text-xs font-semibold bg-slate-100 hover:bg-[#002B49] hover:text-white rounded transition-colors"
                          >
                            Tasks →
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* SECTION 2: UNITS DONE (COMPLETED ACADEMIC RECORD) */}
      {(unitView === 'all' || unitView === 'done') && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Award className="w-4 h-4 text-emerald-600" />
                <span>Units Done (Completed &amp; Graded Transcript)</span>
              </h3>
              <p className="text-xs text-slate-500">
                Successfully passed units from previous semesters
              </p>
            </div>
            <span className="text-xs font-mono text-emerald-700 font-semibold">
              {studentCompletedUnits.length} completed · {totalDoneCredits} credits earned
            </span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            {studentCompletedUnits.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No completed units recorded yet. Click &quot;Add Unit Done&quot; above to log past coursework.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                      <th className="py-3 px-4">Unit Code &amp; Title</th>
                      <th className="py-3 px-4">Semester</th>
                      <th className="py-3 px-4">Lecturer</th>
                      <th className="py-3 px-4 text-center">Credits</th>
                      <th className="py-3 px-4 text-center">Score</th>
                      <th className="py-3 px-4 text-center">Grade</th>
                      <th className="py-3 px-4 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {studentCompletedUnits.map(done => (
                      <tr key={done.CompletedID} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="font-mono font-bold text-[#002B49] text-xs">
                            {done.UnitCode}
                          </div>
                          <div className="font-semibold text-slate-900 text-xs sm:text-sm mt-0.5">
                            {done.UnitName}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                          <div>{done.SemesterCompleted}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{done.AcademicYear}</div>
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
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-2 justify-end">
                            <span className="text-emerald-700 font-semibold inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              {done.Status}
                            </span>
                            {done.CompletedID > 1007 && (
                              <button
                                onClick={() => removeCompletedUnit(done.CompletedID)}
                                title="Remove custom entry"
                                className="p-1 text-slate-400 hover:text-red-600 rounded transition-colors"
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
            )}
          </div>
        </section>
      )}

      {/* Add Unit Done Modal */}
      {isAddDoneOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#002B49] text-white px-5 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">Record Completed Unit (Unit Done)</h3>
                <p className="text-[11px] text-amber-300">
                  Add a previously completed DBIT unit to {currentStudent.Name}&apos;s transcript
                </p>
              </div>
              <button
                onClick={() => setIsAddDoneOpen(false)}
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
                  <label className="block font-bold text-slate-700 mb-1">Semester Completed</label>
                  <input
                    type="text"
                    value={semesterCompleted}
                    onChange={e => setSemesterCompleted(e.target.value)}
                    placeholder="Sep-Dec 2025"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#002B49]"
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

              <div className="grid grid-cols-2 gap-3">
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
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Academic Year</label>
                  <input
                    type="text"
                    value={academicYear}
                    onChange={e => setAcademicYear(e.target.value)}
                    placeholder="2025/2026"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#002B49] font-mono"
                  />
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddDoneOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#002B49] hover:bg-[#00385F] text-white font-bold transition-colors"
                >
                  Save to Units Done
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Unit Details Modal */}
      {selectedCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div
              className="p-5 text-white flex items-start justify-between"
              style={{ backgroundColor: selectedCourse.unit.Color }}
            >
              <div>
                <span className="text-xs font-mono font-bold tracking-wide uppercase opacity-90">
                  {selectedCourse.unit.UnitCode} · {selectedCourse.unit.Credits} Credit Hours
                </span>
                <h3 className="text-xl font-bold mt-1 text-white">
                  {selectedCourse.unit.UnitName}
                </h3>
                <p className="text-xs opacity-90 mt-1">
                  KCA University Department of Computing &amp; IT · {selectedCourse.enrollment.Semester}
                </p>
              </div>
              <button
                onClick={() => setSelectedCourse(null)}
                className="p-1 rounded-lg hover:bg-white/20 text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-xs text-slate-700">
              <div>
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-1">
                  Course Synopsis &amp; Objectives
                </h4>
                <p className="text-slate-600 leading-relaxed text-sm">
                  {selectedCourse.unit.Description}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <span className="text-slate-400 font-medium block mb-1">Assigned Lecturer</span>
                  <div className="font-bold text-slate-900 text-sm">
                    {selectedCourse.lecturer.Name}
                  </div>
                  <div className="text-slate-600 mt-0.5">{selectedCourse.lecturer.Department}</div>
                  <div className="text-blue-600 mt-1 font-mono">{selectedCourse.lecturer.Email}</div>
                  <div className="text-slate-500 mt-0.5">Office: {selectedCourse.lecturer.Office}</div>
                </div>

                <div>
                  <span className="text-slate-400 font-medium block mb-1">Lecture &amp; Lab Venue</span>
                  <div className="font-bold text-slate-900 text-sm">
                    {selectedCourse.room.RoomName}
                  </div>
                  <div className="text-slate-600 mt-0.5">{selectedCourse.room.Location}</div>
                  <div className="text-slate-500 mt-1">Capacity: {selectedCourse.room.Capacity} Seats</div>
                  <div className="text-emerald-700 mt-0.5 font-medium">Equipped with Multimedia Projector</div>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-2">
                  Confirmed Course Registration Record
                </h4>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 font-mono text-[11px] space-y-1">
                  <div>EnrollmentID: <span className="font-semibold">{selectedCourse.enrollment.EnrollmentID}</span></div>
                  <div>Student: <span className="font-semibold">{currentStudent.Name} ({currentStudent.RegNumber})</span></div>
                  <div>Academic Year: <span className="font-semibold">{selectedCourse.enrollment.AcademicYear}</span></div>
                  <div>Status: <span className="text-emerald-600 font-semibold">Active &amp; Confirmed</span></div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  onClick={() => setSelectedCourse(null)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold transition-colors"
                >
                  Close
                </button>
                {onSelectUnitAssignments && (
                  <button
                    onClick={() => {
                      const code = selectedCourse.unit.UnitCode;
                      setSelectedCourse(null);
                      onSelectUnitAssignments(code);
                    }}
                    className="px-4 py-2 rounded-lg bg-[#002B49] hover:bg-[#00385F] text-white font-semibold transition-colors flex items-center gap-1.5"
                  >
                    <span>View Unit Assignments</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
