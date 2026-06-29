"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { medicalRecordApi } from "@/lib/medical-record-api";
import { patientApi } from "@/lib/patient-api";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  FileText,
  Plus,
  Search,
  Calendar,
  User,
  MoreHorizontal,
  Activity,
} from "lucide-react";
import type { MedicalRecord } from "@hospital-saas/types";
import { format, parseISO } from "date-fns";

const columns: ColumnDef<MedicalRecord>[] = [
  {
    accessorKey: "recordDate",
    header: "Date",
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <Calendar className="h-4 w-4 text-muted-foreground" />
        {format(parseISO(row.getValue("recordDate").toString()), "PPP")}
      </div>
    ),
  },
  {
    accessorKey: "recordType",
    header: "Type",
    cell: ({ row }) => (
      <Badge variant="outline">{row.getValue("recordType")}</Badge>
    ),
  },
  {
    accessorKey: "patientId",
    header: "Patient",
    cell: ({ row }) => {
      const patientId = row.original.patientId;
      return (
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-muted-foreground" />
          {patientId.substring(0, 8)}...
        </div>
      );
    },
  },
  {
    accessorKey: "diagnosis",
    header: "Diagnosis",
    cell: ({ row }) => {
      const diagnosis = row.getValue("diagnosis") as string[];
      if (!diagnosis || diagnosis.length === 0) {
        return <span className="text-muted-foreground">-</span>;
      }
      return (
        <div className="flex flex-wrap gap-1">
          {diagnosis.slice(0, 2).map((d, i) => (
            <Badge key={i} variant="secondary" className="text-xs">
              {d}
            </Badge>
          ))}
          {diagnosis.length > 2 && (
            <Badge variant="secondary" className="text-xs">
              +{diagnosis.length - 2}
            </Badge>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "doctorId",
    header: "Doctor",
    cell: ({ row }) => {
      const doctorId = row.original.doctorId;
      return (
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-muted-foreground" />
          Dr. {doctorId.substring(0, 8)}...
        </div>
      );
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const record = row.original;
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href={`/medical-records/${record.id}`}>View Details</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href={`/medical-records/${record.id}/edit`}>Edit</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href={`/patients/${record.patientId}`}>
                View Patient
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];

export default function MedicalRecordsPage() {
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [recordType, setRecordType] = useState<string>("");

  useEffect(() => {
    loadRecords();
  }, [page, searchQuery, recordType]);

  const loadRecords = async () => {
    try {
      setIsLoading(true);
      const response = await medicalRecordApi.getAll({
        page,
        limit: pageSize,
        search: searchQuery || undefined,
        recordType: recordType || undefined,
      });
      setRecords(response.data);
      setTotal(response.total);
    } catch (error) {
      console.error("Failed to load medical records:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Medical Records</h1>
          <p className="text-muted-foreground">
            View and manage patient medical records
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          New Record
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            All Records ({total})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search records..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <select
              value={recordType}
              onChange={(e) => setRecordType(e.target.value)}
              className="rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">All Types</option>
              <option value="CONSULTATION">Consultation</option>
              <option value="PROCEDURE">Procedure</option>
              <option value="LAB_RESULT">Lab Result</option>
              <option value="IMAGING">Imaging</option>
              <option value="PRESCRIPTION">Prescription</option>
              <option value="DISCHARGE_SUMMARY">Discharge Summary</option>
            </select>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center h-32">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
          ) : (
            <DataTable
              columns={columns}
              data={records}
              searchKey="recordType"
              searchPlaceholder="Search by type..."
              pageSize={pageSize}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}