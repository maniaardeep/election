import { EntityManager, type Config } from "../_components/entity-manager";

const config: Config = {
  "title": "Candidate Management",
  "description": "Maintain candidate profiles and their election nominations.",
  "singular": "Candidate",
  "fields": [
    {
      "key": "name",
      "label": "Candidate Name",
      "placeholder": "Enter candidate name"
    },
    {
      "key": "constituency",
      "label": "Constituency",
      "placeholder": "Enter constituency"
    },
    {
      "key": "party",
      "label": "Party",
      "placeholder": "Enter party"
    },
    {
      "key": "election",
      "label": "Election",
      "placeholder": "Enter election"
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
      "label": "Candidate"
    },
    {
      "key": "constituency",
      "label": "Constituency"
    },
    {
      "key": "party",
      "label": "Party"
    },
    {
      "key": "election",
      "label": "Election"
    },
    {
      "key": "status",
      "label": "Status"
    }
  ],
  "initial": [
    {
      "name": "Candidate Demo A",
      "constituency": "Andheri East",
      "party": "Party Reference A",
      "election": "Assembly Election 2024",
      "status": "Active"
    },
    {
      "name": "Candidate Demo B",
      "constituency": "Thane",
      "party": "Party Reference B",
      "election": "Assembly Election 2024",
      "status": "Active"
    }
  ]
};

export default function Page() {
  return <EntityManager config={config} />;
}
