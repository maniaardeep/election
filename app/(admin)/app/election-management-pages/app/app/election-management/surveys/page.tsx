import { EntityManager, type Config } from "../_components/entity-manager";

const config: Config = {
  "title": "Survey Management",
  "description": "Create survey records and monitor collection status.",
  "singular": "Survey",
  "fields": [
    {
      "key": "name",
      "label": "Survey Name",
      "placeholder": "Enter survey name"
    },
    {
      "key": "code",
      "label": "Survey Code",
      "placeholder": "Enter code"
    },
    {
      "key": "area",
      "label": "Coverage Area",
      "placeholder": "Enter area"
    },
    {
      "key": "startDate",
      "label": "Start Date",
      "placeholder": "YYYY-MM-DD"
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
      "label": "Survey Name"
    },
    {
      "key": "code",
      "label": "Code"
    },
    {
      "key": "area",
      "label": "Coverage Area"
    },
    {
      "key": "startDate",
      "label": "Start Date"
    },
    {
      "key": "status",
      "label": "Status"
    }
  ],
  "initial": [
    {
      "name": "Community Feedback",
      "code": "SUR-001",
      "area": "Andheri East",
      "startDate": "2026-12-10",
      "status": "Active"
    },
    {
      "name": "Public Services Survey",
      "code": "SUR-002",
      "area": "Thane",
      "startDate": "2026-12-05",
      "status": "Closed"
    }
  ]
};

export default function Page() {
  return <EntityManager config={config} />;
}
