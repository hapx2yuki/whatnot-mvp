"use client";

import Link from "next/link";
import * as React from "react";

import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export interface DataTableColumn<T> {
  key: string;
  header: string;
  className?: string;
  cell: (row: T) => React.ReactNode;
}

interface DataTableProps<T extends { id: string }> {
  rows: T[];
  columns: DataTableColumn<T>[];
  onRowClick?: (row: T) => void;
  rowHref?: (row: T) => string;
  selectedIds?: string[];
  onToggleAll?: (checked: boolean) => void;
  onToggleRow?: (rowId: string, checked: boolean) => void;
}

export function DataTable<T extends { id: string }>({
  rows,
  columns,
  onRowClick,
  rowHref,
  selectedIds = [],
  onToggleAll,
  onToggleRow,
}: DataTableProps<T>) {
  const allSelected = rows.length > 0 && rows.every((row) => selectedIds.includes(row.id));

  return (
    <Table>
      <TableHeader>
        <TableRow>
          {(onToggleAll || onToggleRow) && (
            <TableHead className="w-12">
              <Checkbox
                checked={allSelected}
                onCheckedChange={(checked) => onToggleAll?.(checked === true)}
                aria-label="全件選択"
              />
            </TableHead>
          )}
          {columns.map((column) => (
            <TableHead key={column.key} className={column.className}>
              {column.header}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => {
          const content = (
            <>
              {(onToggleRow || onToggleAll) && (
                <TableCell className="w-12">
                  <Checkbox
                    checked={selectedIds.includes(row.id)}
                    onCheckedChange={(checked) => onToggleRow?.(row.id, checked === true)}
                    aria-label="行を選択"
                  />
                </TableCell>
              )}
              {columns.map((column) => (
                <TableCell key={`${row.id}-${column.key}`} className={column.className}>
                  {column.cell(row)}
                </TableCell>
              ))}
            </>
          );

          if (rowHref) {
            return (
              <TableRow key={row.id}>
                <TableCell colSpan={columns.length + (onToggleRow || onToggleAll ? 1 : 0)} className="p-0">
                  <Link
                    href={rowHref(row)}
                    className="grid grid-cols-[minmax(0,1fr)]"
                  >
                    <div className="grid grid-cols-subgrid">{content}</div>
                  </Link>
                </TableCell>
              </TableRow>
            );
          }

          return (
            <TableRow
              key={row.id}
              onClick={() => onRowClick?.(row)}
              className={onRowClick ? "cursor-pointer" : undefined}
            >
              {content}
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
