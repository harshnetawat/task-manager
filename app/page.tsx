"use client";
import { Shell, Action } from "./Shell";
import { useState } from "react";
import { CalendarDays, Plus, Pencil, Trash2 } from "lucide-react";
const states = ["To do", "In progress", "Done"];
type Task = { id?: string; title: string; due: string; status: string };
type Data = {
  user: { name: string; admin: boolean; demo: boolean };
  tasks: Task[];
};
export default function Page() {
  return (
    <Shell<Data>
      brand="Daymark"
      headline="Plan your next move."
      info="Keep deadlines, work in progress and finished tasks together on one board."
    >
      {(data, act) => <Board data={data} act={act} />}
    </Shell>
  );
}
function Board({ data, act }: { data: Data; act: Action }) {
  const [draft, edit] = useState<Task>(),
    [q, search] = useState(""),
    [filter, choose] = useState("");
  const today = new Date().toISOString().slice(0, 10);
  return (
    <div className="stack">
      <div className="spread">
        <div>
          <small>
            {data.user.demo ? "Demo workspace" : "Personal workspace"}
          </small>
          <h1>My tasks</h1>
        </div>
        <button
          className="solid"
          onClick={() => edit({ title: "", due: today, status: states[0] })}
        >
          <Plus size={18} />
          New task
        </button>
      </div>
      {draft && (
        <form
          className="panel row"
          onSubmit={async (e) => {
            e.preventDefault();
            if (await act({ ...draft, action: "save" })) edit(undefined);
          }}
        >
          <label className="grow">
            Task name
            <input
              autoFocus
              required
              maxLength={120}
              value={draft.title}
              onChange={(e) => edit({ ...draft, title: e.target.value })}
            />
          </label>
          <label>
            Due date
            <input
              type="date"
              required
              value={draft.due}
              onChange={(e) => edit({ ...draft, due: e.target.value })}
            />
          </label>
          <button className="solid">Save task</button>
          <button type="button" onClick={() => edit(undefined)}>
            Cancel
          </button>
        </form>
      )}
      <div className="row mb-3">
        <input
          style={{ maxWidth: 350 }}
          type="search"
          placeholder="Search tasks"
          aria-label="Search tasks"
          onChange={(e) => search(e.target.value)}
        />
        <select
          aria-label="Filter tasks"
          onChange={(e) => choose(e.target.value)}
        >
          <option value="">All tasks</option>
          {[...states, "Overdue", "Due today"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <div className="cards">
        {states.map((s, i) => {
          const list = data.tasks.filter(
            (t) =>
              t.status === s &&
              t.title.toLowerCase().includes(q.toLowerCase()) &&
              (!filter ||
                filter === s ||
                (filter === "Overdue" && t.due < today && s !== "Done") ||
                (filter === "Due today" && t.due === today)),
          );
          return (
            <section
              key={s}
              className="lane"
              style={
                {
                  "--tone": ["#7589ab", "#6554ef", "#0fba82"][i],
                } as React.CSSProperties
              }
            >
              <h2>
                {s} · {list.length}
              </h2>
              {!list.length && <p>No matching tasks</p>}
              {list.map((t) => (
                <article className="panel" key={t.id}>
                  <h3>{t.title}</h3>
                  <time dateTime={t.due}>
                    <CalendarDays size={15} />
                    {new Date(t.due + "T12:00").toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </time>
                  <div className="spread">
                    <select
                      aria-label={"Status of " + t.title}
                      value={s}
                      onChange={(e) =>
                        act({ ...t, status: e.target.value, action: "save" })
                      }
                    >
                      {states.map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                    <div className="row">
                      <button
                        aria-label={"Edit " + t.title}
                        onClick={() => edit(t)}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        aria-label={"Delete " + t.title}
                        onClick={() =>
                          confirm("Delete this task?") &&
                          act({ id: t.id, action: "delete" })
                        }
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </section>
          );
        })}
      </div>
    </div>
  );
}
