import { EntityManager, type Config } from "../_components/entity-manager";

const config: Config = {
  "title": "Voter Management",
  "description": "Manage voter register records with restricted access to personal information.",
  "singular": "Voter Record",
  "fields": [
    {
      "key": "voterId",
      "label": "Voter ID",
      "placeholder": "Enter voter ID"
    },
    {
      "key": "name",
      "label": "Voter Name",
      "placeholder": "Enter name"
    },
    {
      "key": "booth",
      "label": "Booth Number",
      "placeholder": "Enter booth number"
    },
    {
      "key": "partNo",
      "label": "Part Number",
      "placeholder": "Enter part number"
    },
    {
      "key": "status",
      "label": "Record Status",
      "placeholder": "Active"
    }
  ],
  "columns": [
    {
      "key": "voterId",
      "label": "Voter ID"
    },
    {
      "key": "name",
      "label": "Voter Name"
    },
    {
      "key": "booth",
      "label": "Booth"
    },
    {
      "key": "partNo",
      "label": "Part No."
    },
    {
      "key": "status",
      "label": "Status"
    }
  ],
  "initial": [
    {
      "voterId": "DEMO001",
      "name": "Sample Voter A",
      "booth": "001",
      "partNo": "12",
      "status": "Active"
    },
    {
      "voterId": "DEMO002",
      "name": "Sample Voter B",
      "booth": "002",
      "partNo": "12",
      "status": "Active"
    },
    {
      "voterId": "DEMO003",
      "name": "Sample Voter C",
      "booth": "003",
      "partNo": "18",
      "status": "Active"
    }
  ]
};

export default function Page() {
  return <EntityManager config={config} />;
}
