"use client"

import { createContext, useContext, type ReactNode } from "react"
import type { TemplateData } from "../queries"

const TemplatesContext = createContext<TemplateData[] | null>(null)

type TemplatesProviderProps = { templates: TemplateData[]; children: ReactNode }

/** Pages where boards can be added put this around their content. */
export function TemplatesProvider({ templates, children }: TemplatesProviderProps) {
  return <TemplatesContext value={templates}>{children}</TemplatesContext>
}

export function useTemplates() {
  const templates = useContext(TemplatesContext)
  if (!templates) throw new Error("useTemplates needs a TemplatesProvider around it.")
  return templates
}
