import { EntityManager, type Config } from "../_components/entity-manager";

const config: Config = {
  "title": "Booth Management",
  "description": "Manage polling stations, booth codes and constituency mapping.",
  "singular": "Booth",
  "fields": [
    {
      "key": "boothNo",
      "label": "Booth Number",
      "placeholder": "Enter booth number"
    },
    {
      "key": "name",
      "label": "Polling Station Name",
      "placeholder": "Enter polling station"
    },
    {
      "key": "constituency",
      "label": "Constituency",
      "placeholder": "Enter constituency"
    },
    {
      "key": "address",
      "label": "Address",
      "placeholder": "Enter polling station address"
    },
    {
      "key": "status",
      "label": "Status",
      "placeholder": "Active"
    }
  ],
  "columns": [
    {
      "key": "boothNo",
      "label": "Booth No."
    },
    {
      "key": "name",
      "label": "Polling Station"
    },
    {
      "key": "constituency",
      "label": "Constituency"
    },
    {
      "key": "address",
      "label": "Address"
    },
    {
      "key": "status",
      "label": "Status"
    }
  ],
  "initial": [
    {
      "boothNo": "001",
      "name": "Municipal School A",
      "constituency": "Andheri East",
      "address": "Andheri, Mumbai",
      "status": "Active"
    },
    {
      "boothNo": "002",
      "name": "Community Hall B",
      "constituency": "Andheri East",
      "address": "Andheri, Mumbai",
      "status": "Active"
    },
    {
      "boothNo": "003",
      "name": "Primary School C",
      "constituency": "Thane",
      "address": "Thane, Maharashtra",
      "status": "Active"
    }
  ]
};

export default function Page() {
  return <EntityManager config={config} />;
}
