// Teacher assignments (teacherId / teacherName) are ADMIN-ONLY. Never leak them through public responses.
export function stripScheduleTeachers(schedule) {
  if (!schedule || typeof schedule !== 'object') return schedule;
  const copy = structuredClone(schedule);
  const strip = (o) => {
    if (o && typeof o === 'object') {
      delete o.teacherId;
      delete o.teacherName;
    }
  };
  if (Array.isArray(copy.weekdayMatrix)) {
    for (const block of copy.weekdayMatrix) {
      for (const row of Array.isArray(block?.rows) ? block.rows : []) {
        if (row?.cells && typeof row.cells === 'object') Object.values(row.cells).forEach(strip);
      }
    }
  }
  if (Array.isArray(copy.weekendSchedule)) {
    for (const day of copy.weekendSchedule) {
      (Array.isArray(day?.sessions) ? day.sessions : []).forEach(strip);
    }
  }
  return copy;
}
