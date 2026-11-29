// Decides whether a project record is real enough to show publicly.
// Placeholder records, records without a title, and the old "future home"
// stub (which may still exist in saved Supabase/localStorage content) are hidden.
export function isShowcaseProject(project) {
  if (!project?.title || project.placeholder) return false;
  const content = `${project.title} ${project.summary || ''}`.toLowerCase();
  return !content.includes('future home for an experiment');
}

// Non-numeric visual for a project card that has no screenshot yet.
export function projectMonogram(project) {
  return project.title.trim().charAt(0).toUpperCase();
}
