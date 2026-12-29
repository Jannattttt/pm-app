export function getInitials(fullName: string): string {
  const names = fullName.trim().split(/\s+/)
  const lastInitial = names.length > 1 ? names[names.length - 1].charAt(0) : ''
  return (names[0].charAt(0) + lastInitial).toUpperCase()
}
