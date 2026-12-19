import { EntityManager, type Config } from "../_components/entity-manager";

const config: Config = {
  "title": "Assembly & Ward Master",
  "description": "Maintain assembly segments, municipal wards and their mapping.",
  "singular": "Ward",
  "fields": [
    {
      "key": "name",
      "label": "Ward / Segment Name",
      "placeholder": "Enter name"
    },
    {
      "key": "code",
      "label": "Ward Code",
      "placeholder": "Enter code"
    },
    {
      "key": "constituency",
      "label": "Constituency",
      "placeholder": "Enter constituency"
    },
    {
      "key": "district",
      "label": "District",
      "placeholder": "Enter district"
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
      "label": "Ward / Segment"
    },
    {
      "key": "code",
      "label": "Code"
    },
    {
      "key": "constituency",
      "label": "Constituency"
    },
    {
      "key": "district",
      "label": "District"
    },
    {
      "key": "status",
      "label": "Status"
    }
  ],
  "initial": [
    {
      "name": "Ward 01",
      "code": "W-001",
      "constituency": "Andheri East",
      "district": "Mumbai Suburban",
      "status": "Active"
    },
    {
      "name": "Ward 02",
      "code": "W-002",
      "constituency": "Andheri East",
      "district": "Mumbai Suburban",
      "status": "Active"
    },
    {
      "name": "Ward 03",
      "code": "W-003",
      "constituency": "Thane",
      "district": "Thane",
      "status": "Active"
    }
  ]
};

export default function Page() {
  return <EntityManager config={config} />;
}
