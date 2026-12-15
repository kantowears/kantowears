"use client";

import React, { useMemo, useState } from "react";

interface ActivityLogRow {
  id: string;
  userEmail: string;
  userName: string;
  userRole: string;
  action: string;
  entityType: string;
  entityId: string | null;
  details: string | null;
  createdAt: string;
}

const ENTITY_FILTERS = [
  "ALL",
  "PRODUCT",
  "INVENTORY",
  "ORDER",
  "CATEGORY",
  "BANNER",
  "SETTINGS",
  "STAFF",
  "AUTH",
];

export function ActivityLogsView({ logs }: { logs: ActivityLogRow[] }) {
  const [entityType, setEntityType] = useState("ALL");

  const filtered = useMemo(() => {
    if (entityType === "ALL") return logs;
    return logs.filter((l) => l.entityType === entityType);
  }, [logs, entityType]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DCE1EA] pb-5">
        <div>
          <h1 className="font-display text-3xl font-extrabold uppercase">
            Activity Logs
          </h1>
          <p className="text-xs text-[#525866] mt-1">
            Audit trail associating every administrative action with the responsible account.
          </p>
        </div>

        <select
          value={entityType}
          onChange={(e) => setEntityType(e.target.value)}
          className="border border-[#DCE1EA] bg-white px-3 py-2 font-mono text-xs uppercase"
        >
          {ENTITY_FILTERS.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      </div>

      <div className="border border-[#DCE1EA] bg-white overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#DCE1EA] bg-[#F2F4F8] font-mono text-[10px] uppercase text-[#525866]">
            <tr>
              <th className="p-4">Timestamp</th>
              <th className="p-4">User</th>
              <th className="p-4">Role</th>
              <th className="p-4">Action</th>
              <th className="p-4">Module</th>
              <th className="p-4">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCE1EA]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-[#525866]">
                  No activity logs recorded yet.
                </td>
              </tr>
            ) : (
              filtered.map((log) => (
                <tr key={log.id}>
                  <td className="p-4 font-mono text-[10px] text-[#525866] whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="p-4">
                    <p className="font-semibold">{log.userName}</p>
                    <p className="font-mono text-[10px] text-[#525866]">
                      {log.userEmail}
                    </p>
                  </td>
                  <td className="p-4 font-mono text-[10px] uppercase">
                    {log.userRole}
                  </td>
                  <td className="p-4 font-mono font-semibold">{log.action}</td>
                  <td className="p-4 font-mono text-[10px] uppercase">
                    {log.entityType}
                  </td>
                  <td className="p-4 text-[#525866]">{log.details || "—"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
