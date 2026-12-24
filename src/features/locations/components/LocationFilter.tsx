"use client";

import SelectField from "@/components/ui/SelectField";
import { useLang } from "@/lib/i18n";
import { cityOptions, governorateOptions } from "@/lib/options";

type Props = {
  governorate: string;
  district: string;
  onChange: (patch: { governorate?: string; district?: string }) => void;
};

export default function LocationFilter({ governorate, district, onChange }: Props) {
  const { t, lang } = useLang();
  return (
    <>
      <SelectField
        label={t.filters.governorate}
        value={governorate}
        placeholder={t.filters.allGovernorates}
        options={governorateOptions(lang)}
        onChange={(value) => onChange({ governorate: value, district: "" })}
      />
      <SelectField
        label={t.filters.city}
        value={district}
        placeholder={governorate ? t.filters.allCities : t.filters.pickGovernorate}
        options={cityOptions(governorate, lang)}
        disabled={!governorate}
        onChange={(value) => onChange({ district: value })}
      />
    </>
  );
}
