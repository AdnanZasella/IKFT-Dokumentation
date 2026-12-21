import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router";

import { type Failure, FailureError } from "../api/errors";
import { useFailureText, useT } from "../i18n/language";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { BUTTON_BASE, BUTTON_VARIANTS } from "../ui/buttonStyles";
import { Card } from "../ui/Card";
import { TextField } from "../ui/TextField";
import { type MemberDetails, type MemberRequest, useMember, useSaveMember } from "./memberApi";

interface MemberForm {
  firstName: string;
  lastName: string;
  birthDate: string;
  homeMunicipality: string;
  address: string;
  memberSince: string;
  guardianConsent: boolean;
}

const FIELDS = ["firstName", "lastName", "birthDate", "homeMunicipality", "address", "memberSince"] as const;

/** Sidan för att lägga till en medlem (`/members/new`) eller redigera en (`/members/:id/edit`). Bara för Admin. */
export function MemberFormPage() {
  const { id } = useParams();
  return id ? <EditMember id={id} /> : <MemberFormView />;
}

function EditMember({ id }: { id: string }) {
  const member = useMember(id);
  const t = useT();
  if (member.isPending) {
    return <p role="status">{t("common.loading")}</p>;
  }
  if (member.isError) {
    return <Alert>{t("member.loadFailed")}</Alert>;
  }
  return <MemberFormView member={member.data} />;
}

function MemberFormView({ member }: { member?: MemberDetails }) {
  const t = useT();
  const failureText = useFailureText();
  const navigate = useNavigate();
  const save = useSaveMember(member?.id);
  const [failure, setFailure] = useState<Failure | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<MemberForm>({
    defaultValues: {
      firstName: member?.firstName ?? "",
      lastName: member?.lastName ?? "",
      birthDate: member?.birthDate ?? "",
      homeMunicipality: member?.homeMunicipality ?? "",
      address: member?.address ?? "",
      memberSince: member?.memberSince ?? "",
      guardianConsent: member?.guardianConsent ?? false,
    },
  });

  async function onSubmit(values: MemberForm) {
    setFailure(null);
    const body: MemberRequest = {
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      birthDate: values.birthDate,
      homeMunicipality: values.homeMunicipality.trim(),
      address: values.address.trim() || undefined,
      memberSince: values.memberSince || undefined,
      guardianConsent: values.guardianConsent,
      // En redigering ändrar inte status. Inaktivera och aktivera görs på medlemmens sida.
      status: member?.status,
    };
    try {
      const saved = await save.mutateAsync(body);
      await navigate(`/members/${saved.id}`);
    } catch (error) {
      if (!(error instanceof FailureError)) {
        throw error;
      }
      const result = error.failure;
      let shownOnField = false;
      for (const name of FIELDS) {
        const message = result.fields[name];
        if (message) {
          setError(name, { type: "server", message });
          shownOnField = true;
        }
      }
      if (!shownOnField) {
        setFailure(result);
      }
    }
  }

  const required = { required: t("memberForm.required") };
  const optional = (key: Parameters<typeof t>[0]) => `${t(key)} (${t("memberForm.optional")})`;
  const title = member
    ? t("memberForm.editTitle", { name: `${member.firstName} ${member.lastName}` })
    : t("memberForm.newTitle");

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <h1 className="text-2xl font-bold text-accent">{title}</h1>
      <Card>
        <form onSubmit={(event) => void handleSubmit(onSubmit)(event)} noValidate className="flex flex-col gap-4">
          {failure ? <Alert>{failureText(failure)}</Alert> : null}
          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              label={t("field.firstName")}
              autoComplete="off"
              error={errors.firstName?.message}
              {...register("firstName", required)}
            />
            <TextField
              label={t("field.lastName")}
              autoComplete="off"
              error={errors.lastName?.message}
              {...register("lastName", required)}
            />
            <div className="flex flex-col gap-1">
              <TextField
                label={t("field.birthDate")}
                type="date"
                error={errors.birthDate?.message}
                {...register("birthDate", required)}
              />
              <p className="text-xs text-muted">{t("memberForm.birthDateHint")}</p>
            </div>
            <TextField
              label={t("field.homeMunicipality")}
              autoComplete="off"
              error={errors.homeMunicipality?.message}
              {...register("homeMunicipality", required)}
            />
            <TextField
              label={optional("field.address")}
              autoComplete="off"
              error={errors.address?.message}
              {...register("address")}
            />
            <TextField
              label={optional("field.memberSince")}
              type="date"
              error={errors.memberSince?.message}
              {...register("memberSince")}
            />
          </div>
          <label className="flex min-h-11 items-center gap-3 text-sm font-semibold">
            <input type="checkbox" className="size-5 accent-accent" {...register("guardianConsent")} />
            {t("field.guardianConsent")}
          </label>
          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? t("memberForm.saving") : t("memberForm.save")}
            </Button>
            <Link
              to={member ? `/members/${member.id}` : "/members"}
              className={`${BUTTON_BASE} ${BUTTON_VARIANTS.secondary}`}
            >
              {t("memberForm.cancel")}
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}
