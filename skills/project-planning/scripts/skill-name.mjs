export const maxSkillNameLength = 64;

export function isSkillName(name) {
  return (
    name.length <= maxSkillNameLength && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)
  );
}
