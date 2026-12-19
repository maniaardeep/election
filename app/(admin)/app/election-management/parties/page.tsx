import { EntityManager, type Config } from "../_components/entity-manager";

const config: Config = {
  "title": "Political Party Master",
  "description": "Maintain party reference records and registration details.",
  "singular": "Party",
  "fields": [
    {
      "key": "name",
      "label": "Party Name",
      "placeholder": "Enter party name"
    },
    {
      "key": "shortName",
      "label": "Short Name",
      "placeholder": "Enter abbreviation"
    },
    {
      "key": "symbol",
      "label": "Symbol / Reference",
      "placeholder": "Enter symbol name"
    },
    {
      "key": "registration",
      "label": "Registration Reference",
      "placeholder": "Enter reference"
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
      "label": "Party Name"
    },
    {
      "key": "shortName",
      "label": "Short Name"
    },
    {
      "key": "symbol",
      "label": "Symbol"
    },
    {
      "key": "registration",
      "label": "Registration Ref."
    },
    {
      "key": "status",
      "label": "Status"
    }
  ],
  "initial": [
    {
      "name": "Party Reference A",
      "shortName": "PRA",
      "symbol": "Symbol A",
      "registration": "REF-DEMO-01",
      "status": "Active"
    },
    {
      "name": "Party Reference B",
      "shortName": "PRB",
      "symbol": "Symbol B",
      "registration": "REF-DEMO-02",
      "status": "Active"
    }
  ]
};

export default function Page() {
  return <EntityManager config={config} />;
}
