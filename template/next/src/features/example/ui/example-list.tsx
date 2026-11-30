import { EmptyState } from "@/shared/ui";
import type { Example } from "../domain/IExampleRepository";

export function ExampleList({
  examples,
  signedIn,
}: {
  examples: Example[];
  signedIn: boolean;
}) {
  // Three states, three different sentences. An empty list that says nothing
  // reads as a broken page; one that says "nothing here yet" and shows the way
  // out reads as a product (SDD/DESIGN.md §6: zero actions without a response).
  if (!signedIn) {
    return (
      <EmptyState
        title="Signed out"
        description="Examples are only listed for the signed-in owner. Sign in with the demo header and they appear here."
      />
    );
  }

  if (examples.length === 0) {
    return (
      <EmptyState
        title="No examples yet"
        description="Submit the form and the record shows up here — that round trip is the whole example slice."
      />
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {examples.map((example) => (
        <li key={example.id} className="card">
          <h3 className="text-headline-sm">{example.title}</h3>
          <p className="mt-1 text-body-sm text-text-secondary">{example.body}</p>
        </li>
      ))}
    </ul>
  );
}
