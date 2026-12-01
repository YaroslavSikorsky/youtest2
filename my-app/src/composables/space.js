import { reactive } from "vue";

function readUser() {
  try {
    return JSON.parse(localStorage.getItem("user")) || null;
  } catch {
    return null;
  }
}

function readMembers() {
  try {
    return JSON.parse(localStorage.getItem("groupMembers")) || [];
  } catch {
    return [];
  }
}

export const spaceState = reactive({
  mode: localStorage.getItem("space:mode") === "us" ? "us" : "me",
  members: readMembers(),
  sharedVersion: 0
});

function sharedKey() {
  return `space:sharedNotes:${readUser()?.id || "guest"}`;
}

function readSharedIds() {
  try {
    return JSON.parse(localStorage.getItem(sharedKey())) || [];
  } catch {
    return [];
  }
}

export function setSpace(mode) {
  spaceState.mode = mode === "us" ? "us" : "me";
  localStorage.setItem("space:mode", spaceState.mode);
}

export function refreshMembers() {
  spaceState.members = readMembers();
}

export function isSharedSpace() {
  return spaceState.mode === "us";
}

export function hasMembers() {
  return spaceState.members.length > 0;
}

export function isNoteShared(noteId) {
  return readSharedIds().includes(noteId);
}

export function toggleNoteShared(noteId) {
  const ids = readSharedIds();
  const index = ids.indexOf(noteId);
  if (index === -1) ids.push(noteId);
  else ids.splice(index, 1);

  localStorage.setItem(sharedKey(), JSON.stringify(ids));
  spaceState.sharedVersion += 1;
  return index === -1;
}
