"use client"

import { useId, type ReactNode } from "react"
import { BUILT_IN_IDS, BUILT_IN_TEMPLATES, DEFAULT_TEMPLATE } from "../built-in"
import { TemplateMenu } from "./template-menu"
import { TemplateOption } from "./template-option"
import { useTemplates } from "./templates-context"

const READY_MADE_IDS = BUILT_IN_IDS.filter((id) => id !== DEFAULT_TEMPLATE)

/** Part of a form: the choice is in its "template" field. */
export function TemplatePicker() {
  const templates = useTemplates()
  const own = templates.filter(({ isOwn }) => isOwn)
  const others = templates.filter(({ isOwn }) => !isOwn)

  return (
    <fieldset className="grid min-w-0 grid-cols-1 gap-3">
      <legend className="mb-3 text-sm font-medium">Start from</legend>
      <TemplateOption
        id={DEFAULT_TEMPLATE}
        {...BUILT_IN_TEMPLATES[DEFAULT_TEMPLATE]}
        defaultChecked
      />
      {own.length > 0 && (
        <TemplateGroup title="Your templates">
          {own.map((template) => (
            <TemplateOption
              key={template.id}
              id={template.id}
              name={template.name}
              setup={template.setup}
              menu={<TemplateMenu template={template} />}
            />
          ))}
        </TemplateGroup>
      )}
      {others.length > 0 && (
        <TemplateGroup title="Shared by others">
          {others.map(({ id, name, setup, ownerName }) => (
            <TemplateOption key={id} id={id} name={name} setup={setup} ownerName={ownerName} />
          ))}
        </TemplateGroup>
      )}
      <TemplateGroup title="Ready-made">
        {READY_MADE_IDS.map((id) => (
          <TemplateOption key={id} id={id} {...BUILT_IN_TEMPLATES[id]} />
        ))}
      </TemplateGroup>
    </fieldset>
  )
}

function TemplateGroup({ title, children }: { title: string; children: ReactNode }) {
  const titleId = useId()
  return (
    <div role="group" aria-labelledby={titleId} className="mt-3 grid grid-cols-1 gap-3">
      <h3 id={titleId} className="text-sm text-muted-foreground">
        {title}
      </h3>
      {children}
    </div>
  )
}
