import { useState } from "react";
import { Link } from "wouter";
import { format } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { useListOrders } from "@workspace/api-client-react";
import { rupiah } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

export default function DashboardOrders() {
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const { data: orders, isLoading } = useListOrders({
    status: statusFilter === "ALL" ? undefined : statusFilter,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">My Orders</h1>
        <div className="flex items-center gap-4">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Status</SelectItem>
              <SelectItem value="WAITING">Waiting SMS</SelectItem>
              <SelectItem value="OTP_RECEIVED">OTP Received</SelectItem>
              <SelectItem value="FINISHED">Finished</SelectItem>
              <SelectItem value="CANCELLED">Cancelled</SelectItem>
            </SelectContent>
          </Select>
          <Link href="/dashboard/buy">
            <Button>Buy Number</Button>
          </Link>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Phone Number</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Country</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>OTP Code</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right pr-6">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-10 text-muted-foreground">
                    Loading orders...
                  </TableCell>
                </TableRow>
              ) : !orders || orders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-10 text-muted-foreground">
                    No orders found.
                  </TableCell>
                </TableRow>
              ) : (
                orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-mono font-medium pl-6">
                      +{order.phoneNumber}
                    </TableCell>
                    <TableCell>{order.serviceName || order.service}</TableCell>
                    <TableCell>{order.countryName || order.country}</TableCell>
                    <TableCell>
                      <StatusBadge status={order.status} />
                    </TableCell>
                    <TableCell className="font-mono text-primary font-bold">
                      {order.otpCode || "-"}
                    </TableCell>
                    <TableCell>{rupiah(order.price)}</TableCell>
                    <TableCell>{format(new Date(order.createdAt), "MMM d, HH:mm")}</TableCell>
                    <TableCell className="text-right pr-6">
                      <Link href={`/dashboard/orders/${order.id}`}>
                        <Button variant="outline" size="sm">Details</Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
