import { EntityManager, type Config } from "../_components/entity-manager";

const config: Config = {
  "title": "Election Reports",
  "description": "Browse report register and export the visible report list.",
  "singular": "Report",
  "fields": [
    {
      "key": "name",
      "label": "Report Name",
      "placeholder": "Enter report name"
    },
    {
      "key": "type",
      "label": "Report Type",
      "placeholder": "Booth / Constituency / Summary"
    },
    {
      "key": "period",
      "label": "Reporting Period",
      "placeholder": "Enter period"
    },
    {
      "key": "owner",
      "label": "Prepared By",
      "placeholder": "Enter owner"
    },
    {
      "key": "status",
      "label": "Status",
      "placeholder": "Ready"
    }
  ],
  "columns": [
    {
      "key": "name",
      "label": "Report Name"
    },
    {
      "key": "type",
      "label": "Report Type"
    },
    {
      "key": "period",
      "label": "Period"
    },
    {
      "key": "owner",
      "label": "Prepared By"
    },
    {
      "key": "status",
      "label": "Status"
    }
  ],
  "initial": [
    {
      "name": "Booth Summary",
      "type": "Booth",
      "period": "December 2026",
      "owner": "System Admin",
      "status": "Ready"
    },
    {
      "name": "Constituency Overview",
      "type": "Constituency",
      "period": "December 2026",
      "owner": "System Admin",
      "status": "Ready"
    },
    {
      "name": "Survey Summary",
      "type": "Survey",
      "period": "November 2026",
      "owner": "System Admin",
      "status": "Ready"
    }
  ]
};

export default function Page() {
  return <EntityManager config={config} />;
}
