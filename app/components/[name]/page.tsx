import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { Showcase } from "@/components/site/showcase"
import { readReference } from "@/lib/docs"
import { Markdown } from "@/lib/markdown"
import { components, getComponent } from "@/lib/site"

export const dynamicParams = false

export function generateStaticParams() {
  return components.map((c) => ({ name: c.name }))
}

export async function generateMetadata({ params }: PageProps<"/components/[name]">): Promise<Metadata> {
  const item = getComponent((await params).name)
  return item ? { title: `${item.title} · craft-motion`, description: item.description } : {}
}

export default async function ComponentPage({ params }: PageProps<"/components/[name]">) {
  const { name } = await params
  const item = getComponent(name)
  if (!item) notFound()
  const index = components.indexOf(item)
  const reference = readReference(name)
  const prev = components[index - 1]
  const next = components[index + 1]

  return (
    <>
      <Showcase item={item} index={index} reference={reference} api={<Markdown source={reference} />} />
      <nav aria-label="Pagination" className="mt-16 flex justify-between gap-4 border-t pt-6 text-sm">
        {prev ? (
          <Link href={`/components/${prev.name}`} className="text-muted-foreground hover:text-foreground">
            ← {prev.title}
          </Link>
        ) : <span />}
        {next ? (
          <Link href={`/components/${next.name}`} className="text-muted-foreground hover:text-foreground">
            {next.title} →
          </Link>
        ) : null}
      </nav>
    </>
  )
}
