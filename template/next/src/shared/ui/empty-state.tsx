import type { ReactNode } from "react";

/**
 * The empty state — what a list looks like before it is a list.
 *
 * An empty list without this reads as a broken page: the visitor cannot tell
 * "nothing here yet" from "this failed to load", and both look like the
 * developer gave up. So the empty state says three things — what this place is
 * for, why it is empty, and the one action that fills it — and nothing else.
 * Illustration is deliberately absent: a drawing would be the loudest thing on
 * the screen, and the message is the point.
 */
export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  /** The one action that fills this place. Omit it and the state is a notice. */
  action?: ReactNode;
}) {
  return (
    <div className="card flex flex-col items-start gap-3 py-10 text-center">
      <p className="label-mono flex items-center gap-2">
        <span className="status-dot" aria-hidden="true" />
        Empty
      </p>
      <h3 className="text-headline-sm">{title}</h3>
      <p className="mx-auto max-w-md text-body-sm text-text-secondary">{description}</p>
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
