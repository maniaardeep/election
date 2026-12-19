import { EntityManager, type Config } from "../_components/entity-manager";

const config: Config = {
  "title": "Election Master",
  "description": "Create and maintain election records and election schedules.",
  "singular": "Election",
  "fields": [
    {
      "key": "name",
      "label": "Election Name",
      "placeholder": "Enter election name"
    },
    {
      "key": "type",
      "label": "Election Type",
      "placeholder": "General / Assembly / Local Body"
    },
    {
      "key": "year",
      "label": "Election Year",
      "placeholder": "2026"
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
      "label": "Election Name"
    },
    {
      "key": "type",
      "label": "Election Type"
    },
    {
      "key": "year",
      "label": "Year"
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
      "name": "Maharashtra Assembly Election",
      "type": "Assembly",
      "year": "2024",
      "startDate": "2024-10-15",
      "status": "Completed"
    },
    {
      "name": "Municipal Corporation Election",
      "type": "Local Body",
      "year": "2026",
      "startDate": "2026-12-01",
      "status": "Active"
    },
    {
      "name": "General Election",
      "type": "General",
      "year": "2024",
      "startDate": "2024-04-19",
      "status": "Completed"
    }
  ]
};

export default function Page() {
  return <EntityManager config={config} />;
}
