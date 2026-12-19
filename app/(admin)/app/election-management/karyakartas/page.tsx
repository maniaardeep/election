import { EntityManager, type Config } from "../_components/entity-manager";

const config: Config = {
  "title": "Karyakarta Management",
  "description": "Manage field team member records, roles and assigned areas.",
  "singular": "Karyakarta",
  "fields": [
    {
      "key": "name",
      "label": "Name",
      "placeholder": "Enter name"
    },
    {
      "key": "code",
      "label": "Member Code",
      "placeholder": "Enter member code"
    },
    {
      "key": "role",
      "label": "Role",
      "placeholder": "Field Coordinator / Volunteer"
    },
    {
      "key": "area",
      "label": "Assigned Area",
      "placeholder": "Enter assigned area"
    },
    {
      "key": "status",
      "label": "Status",
      "placeholder": "Active"
    }
  ],
  "columns": [
    {
      "key": "name",
      "label": "Name"
    },
    {
      "key": "code",
      "label": "Member Code"
    },
    {
      "key": "role",
      "label": "Role"
    },
    {
      "key": "area",
      "label": "Assigned Area"
    },
    {
      "key": "status",
      "label": "Status"
    }
  ],
  "initial": [
    {
      "name": "Team Member A",
      "code": "MEM-001",
      "role": "Field Coordinator",
      "area": "Andheri East",
      "status": "Active"
    },
    {
      "name": "Team Member B",
      "code": "MEM-002",
      "role": "Volunteer",
      "area": "Thane",
      "status": "Active"
    },
    {
      "name": "Team Member C",
      "code": "MEM-003",
      "role": "Booth Coordinator",
      "area": "Ward 01",
      "status": "Active"
    }
  ]
};

export default function Page() {
  return <EntityManager config={config} />;
}
