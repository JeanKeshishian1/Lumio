import type { ReactNode } from "react";

/** The top of every tab screen: a big serif title and a short line under it. */
export function PageHeader({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-1">
      <h1 className="font-serif text-4xl font-semibold">{title}</h1>
      {children ? <p className="text-muted">{children}</p> : null}
    </header>
  );
}
