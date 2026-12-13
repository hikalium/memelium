# Keep the core content of a view whole, and the rest reachable {#e302c1a4-fe31-4d35-a5f6-05b61b81fc4a}

Level: MUST

This policy applies to every site that is built to show content to a person. Examples include a web
view, a terminal transcript, and an endpoint that carries content only to a view. Such an endpoint
is part of the view it serves. A site that is built to pass data to storage, to a language model, or
to another program is governed by
[must/truncate-only-by-ruling](#4418f586-cc82-4d01-9c20-cf798e83145e) instead, even when a person
can also read that data. A program or a model that reads a view reads it as a view, and it reads
the place that a notice names when it needs the whole content.

The content of a view is either core content or supporting content. Core content is the content
that the view exists to show. To test whether content is core, ask whether the view still serves
its purpose when that content is shown only in a short form. If it does not, that content is core.
In a chat feed, the messages between the operator and the agent are core content. The tool calls
between the messages, their output, and the model's reasoning are supporting content.

A view MUST show its core content whole, without any action from the reader. A view MAY show its
supporting content in a short form only in one of the two ways below. Neither way needs a ruling.

1. A fold. The short form shows that it can be opened, and it opens in place, without leaving the
   view, to the whole content with nothing left out. Opening can take more than one step, such as a
   fold inside a fold. The view may hold only part of the content and fetch the whole when the
   reader opens it.
2. A cut with a notice, for a view that cannot open content in place, such as a terminal
   transcript. Where the content is cut, the view tells the reader three things: that something was
   removed, how much was removed, and where the whole content is. The whole content is available
   at that place.

This policy exists because a person reads a view to see what happened, and a short form that keeps
the whole content one action away helps that without losing anything. A rule that requires a ruling
for every short form fits data that a program reads, but in a view it required a ruling for each
summary line of a chat feed even though nothing was lost. Folding without a limit would hide the
content that the view is for, so core content is never shortened. The cost is that a reviewer has
to decide which content is core for each view, and that a long message makes the view long.

This policy is enforced by code review. Reviewers check each view and the endpoints that serve it.
They check that core content is shown whole, that each short form of supporting content is a fold
or a cut with a notice, and that each fold opens to the whole content.
