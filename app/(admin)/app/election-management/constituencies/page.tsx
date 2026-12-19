import { EntityManager, type Config } from "../_components/entity-manager";

const config: Config = {
  "title": "State & Constituency",
  "description": "Manage state, district and constituency master records.",
  "singular": "Constituency",
  "fields": [
    {
      "key": "name",
      "label": "Constituency Name",
      "placeholder": "Enter constituency"
    },
    {
      "key": "state",
      "label": "State",
      "placeholder": "Enter state"
    },
    {
      "key": "district",
      "label": "District",
      "placeholder": "Enter district"
    },
    {
      "key": "code",
      "label": "Constituency Code",
      "placeholder": "Enter code"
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
      "label": "Constituency"
    },
    {
      "key": "state",
      "label": "State"
    },
    {
      "key": "district",
      "label": "District"
    },
    {
      "key": "code",
      "label": "Code"
    },
    {
      "key": "status",
      "label": "Status"
    }
  ],
  "initial": [
    {
      "name": "Andheri East",
      "state": "Maharashtra",
      "district": "Mumbai Suburban",
      "code": "AC-166",
      "status": "Active"
    },
    {
      "name": "Thane",
      "state": "Maharashtra",
      "district": "Thane",
      "code": "AC-148",
      "status": "Active"
    },
    {
      "name": "Pune Cantonment",
      "state": "Maharashtra",
      "district": "Pune",
      "code": "AC-215",
      "status": "Active"
    }
  ]
};

export default function Page() {
  return <EntityManager config={config} />;
}
