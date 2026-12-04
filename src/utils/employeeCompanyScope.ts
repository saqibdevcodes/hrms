type CompanyAssignedOption = {
  companyAssignments?: { companyId: string }[] | null
}

/** An employee can use an option belonging to any of their selected companies. */
export function isAvailableForCompanies(
  item: CompanyAssignedOption | null | undefined,
  companyIds: readonly string[],
): boolean {
  return item?.companyAssignments?.some((assignment) => companyIds.includes(assignment.companyId)) ?? false
}
