
"use client";

import { useState } from "react";
import {
  ShieldCheck,
  Save,
  Check,
  Search,
  RefreshCw,
} from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const roles = [
  { id: 1, name: "Admin", description: "Full system access" },
  { id: 2, name: "Manager", description: "Manage clients and users" },
  { id: 3, name: "Staff", description: "Limited operational access" },
  { id: 4, name: "Viewer", description: "Read-only access" },
];

const modules = [
  "Dashboard",
  "Client Management",
  "Client List",
  "User Type",
  "User List",
  "Role Permissions",
  "Data Uploads",
  "Device Users",
  "Reports",
  "Settings",
];

const permissionTypes = ["View", "Add", "Edit", "Delete"] as const;

type Permission = {
  View: boolean;
  Add: boolean;
  Edit: boolean;
  Delete: boolean;
};

type PermissionState = Record<string, Record<string, Permission>>;

const createDefaultPermissions = (): PermissionState => {
  const result: PermissionState = {};

  roles.forEach((role) => {
    result[role.name] = {};

    modules.forEach((module) => {
      result[role.name][module] = {
        View: role.name === "Admin",
        Add: role.name === "Admin",
        Edit: role.name === "Admin",
        Delete: role.name === "Admin",
      };
    });
  });

  return result;
};

export default function RolePermissionsPage() {
  const [selectedRole, setSelectedRole] = useState("Admin");
  const [search, setSearch] = useState("");
  const [permissions, setPermissions] = useState<PermissionState>(
    createDefaultPermissions
  );

  const filteredModules = modules.filter((module) =>
    module.toLowerCase().includes(search.toLowerCase())
  );

  const togglePermission = (
    module: string,
    permission: keyof Permission
  ) => {
    setPermissions((prev) => ({
      ...prev,
      [selectedRole]: {
        ...prev[selectedRole],
        [module]: {
          ...prev[selectedRole][module],
          [permission]: !prev[selectedRole][module][permission],
        },
      },
    }));
  };

  const toggleAll = (value: boolean) => {
    setPermissions((prev) => ({
      ...prev,
      [selectedRole]: Object.fromEntries(
        modules.map((module) => [
          module,
          {
            View: value,
            Add: value,
            Edit: value,
            Delete: value,
          },
        ])
      ),
    }));
  };

  const handleSave = () => {
    console.log("Role Permissions:", permissions[selectedRole]);
    alert("Permissions are ready. Connect the save API to persist changes.");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Role Permissions"
        description="Manage module-wise access and permissions for each role."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {roles.map((role) => (
          <Card
            key={role.id}
            onClick={() => setSelectedRole(role.name)}
            className={`cursor-pointer transition-all ${
              selectedRole === role.name
                ? "border-primary shadow-sm"
                : "hover:border-primary/50"
            }`}
          >
            <CardContent className="flex items-center gap-3 p-4">
              <div className="rounded-lg bg-primary/10 p-3 text-primary">
                <ShieldCheck className="h-5 w-5" />
              </div>

              <div className="min-w-0">
                <p className="font-semibold">{role.name}</p>
                <p className="text-xs text-muted-foreground">
                  {role.description}
                </p>
              </div>

              {selectedRole === role.name && (
                <Check className="ml-auto h-5 w-5 text-primary" />
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5" />
              {selectedRole} Permissions
            </CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Configure access for each module.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => toggleAll(true)}
            >
              Select All
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => toggleAll(false)}
            >
              Clear All
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search modules..."
                className="pl-9"
              />
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setSearch("")}
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Reset Search
            </Button>
          </div>

          <div className="overflow-x-auto rounded-md border">
            <table className="w-full min-w-[650px] text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="p-3 text-left font-medium">Module</th>
                  {permissionTypes.map((permission) => (
                    <th
                      key={permission}
                      className="p-3 text-center font-medium"
                    >
                      {permission}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {filteredModules.map((module) => (
                  <tr key={module} className="border-b last:border-0">
                    <td className="p-3 font-medium">{module}</td>

                    {permissionTypes.map((permission) => (
                      <td key={permission} className="p-3 text-center">
                        <input
                          type="checkbox"
                          checked={
                            permissions[selectedRole][module][permission]
                          }
                          onChange={() =>
                            togglePermission(module, permission)
                          }
                          className="h-4 w-4 cursor-pointer accent-primary"
                          aria-label={`${permission} ${module}`}
                        />
                      </td>
                    ))}
                  </tr>
                ))}

                {filteredModules.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="p-6 text-center text-muted-foreground"
                    >
                      No modules found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end border-t pt-4">
            <Button type="button" onClick={handleSave}>
              <Save className="mr-2 h-4 w-4" />
              Save Permissions
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
