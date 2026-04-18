import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Mail, Ban } from "lucide-react";

const users = [
  { name: "Ayesha Khan", email: "ayesha@lums.edu.pk", inst: "LUMS", hours: 47, status: "active" },
  { name: "Bilal Ahmed", email: "bilal@nu.edu.pk", inst: "FAST", hours: 32, status: "active" },
  { name: "Fatima Sheikh", email: "fatima@aku.edu", inst: "AKU", hours: 89, status: "active" },
  { name: "Hamza Tariq", email: "hamza@nust.edu.pk", inst: "NUST", hours: 12, status: "active" },
  { name: "Sara Malik", email: "sara@iba.edu.pk", inst: "IBA", hours: 156, status: "active" },
  { name: "Usman Riaz", email: "usman@pu.edu.pk", inst: "Punjab Univ.", hours: 4, status: "suspended" },
];

const Users = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-3xl font-display font-extrabold">Registered Users</h1>
      <p className="text-muted-foreground mt-1">All volunteers across the platform.</p>
    </div>

    <div className="flex gap-3">
      <div className="relative flex-1 max-w-md">
        <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search users..." className="pl-9" />
      </div>
    </div>

    <Card>
      <CardContent className="p-0">
        <div className="divide-y divide-border">
          {users.map(u => (
            <div key={u.email} className="p-4 md:p-5 flex flex-col md:flex-row md:items-center gap-4 hover:bg-muted/30 transition-colors">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="h-11 w-11 rounded-full gradient-hero flex items-center justify-center text-primary-foreground font-bold shrink-0">{u.name.charAt(0)}</div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold truncate">{u.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{u.email} • {u.inst}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="outline">{u.hours}h served</Badge>
                <Badge variant="outline" className={u.status === "active" ? "border-secondary text-secondary" : "border-destructive text-destructive"}>{u.status}</Badge>
                <Button size="sm" variant="ghost" className="h-8 w-8 p-0"><Mail className="h-4 w-4" /></Button>
                <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-destructive"><Ban className="h-4 w-4" /></Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  </div>
);

export default Users;
