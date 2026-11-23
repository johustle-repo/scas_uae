import { store } from "@/actions/App/Http/Controllers/DogController";
import {
    ArrowLeftIcon,
    ArrowRightIcon,
    CheckIcon,
    PlusIcon,
} from "@/components/icons";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { AuthenticatedLayout } from "@/layouts/authenticated-layout";
import { cn } from "@/lib/utils";
import { Form, Head } from "@inertiajs/react";
import {
    type KeyboardEvent,
    type ReactElement,
    type ReactNode,
    useRef,
    useState,
} from "react";

/** Dropdown choices for each Dog Register column, keyed by column header. */
type RegisterOptions = Record<string, string[]>;

interface DogCreateProps {
    nextScasId: string;
    registerOptions: RegisterOptions;
}

/** Steps group the Dog Register's columns in register order. */
const STEPS = [
    "Basic Details",
    "Status",
    "Personality & Compatibility",
    "Training & Care",
    "Photo & Review",
];

/** The step holding each field, so a validation error opens the right step. */
const FIELD_STEPS: Record<string, number> = {
    publish_to_bot: 1,
    adoption_status: 1,
    foster_status: 1,
    vaccination_status: 1,
    neutering_status: 1,
    microchip_status: 1,
    energy_level: 2,
    personality_description: 2,
    children_assessment: 2,
    children_observations: 2,
    dogs_assessment: 2,
    dogs_observations: 2,
    cats_assessment: 2,
    cats_observations: 2,
    owner_experience: 2,
    home_requirements: 2,
    alone_time_observations: 2,
    house_training: 3,
    lead_walking: 3,
    basic_commands_notes: 3,
    care_summary: 3,
    feeding_guidance: 3,
    known_background: 3,
    photo: 4,
    register_photo_url: 4,
    profile_url: 4,
    last_reviewed_on: 4,
    reviewed_by: 4,
};

export default function DogCreate({
    nextScasId,
    registerOptions,
}: DogCreateProps) {
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [step, setStep] = useState(0);
    const stepRefs = useRef<(HTMLDivElement | null)[]>([]);
    const saveAndAddMedicalRef = useRef<HTMLInputElement>(null);
    const isLastStep = step === STEPS.length - 1;

    function currentStepIsValid(): boolean {
        const fields =
            stepRefs.current[step]?.querySelectorAll<
                HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
            >("input, select, textarea") ?? [];

        for (const field of fields) {
            if (!field.checkValidity()) {
                field.reportValidity();

                return false;
            }
        }

        return true;
    }

    function goNext() {
        if (currentStepIsValid()) {
            setStep((value) => Math.min(value + 1, STEPS.length - 1));
        }
    }

    function handleKeyDown(e: KeyboardEvent<HTMLFormElement>) {
        const isTextInput =
            e.target instanceof HTMLInputElement ||
            e.target instanceof HTMLSelectElement;

        if (e.key === "Enter" && isTextInput && !isLastStep) {
            e.preventDefault();
            goNext();
        }
    }

    function stepPanel(index: number, children: ReactNode) {
        return (
            <div
                ref={(element) => {
                    stepRefs.current[index] = element;
                }}
                className={cn(
                    "grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2",
                    step !== index && "hidden",
                )}
            >
                {children}
            </div>
        );
    }

    return (
        <>
            <Head title="Add New Dog" />

            <PageHeader
                title="Add New Dog"
                icon={PlusIcon}
                description="Enter a new dog using the same columns as the Dog Register."
            />

            <ol className="mb-6 flex flex-wrap items-center gap-2 text-xs">
                {STEPS.map((label, index) => (
                    <li key={label} className="flex items-center gap-2">
                        <span
                            className={cn(
                                "flex size-5 items-center justify-center rounded-full text-[10px] font-semibold",
                                index < step &&
                                    "bg-brand-200 text-brand-800 dark:bg-brand-800 dark:text-brand-100",
                                index === step &&
                                    "bg-brand-800 text-white dark:bg-brand-600",
                                index > step &&
                                    "bg-neutral-100 text-neutral-500 dark:bg-neutral-800",
                            )}
                        >
                            {index < step ? (
                                <CheckIcon className="size-3" />
                            ) : (
                                index + 1
                            )}
                        </span>
                        <span
                            className={cn(
                                index === step
                                    ? "font-medium text-neutral-900 dark:text-neutral-100"
                                    : "text-neutral-500 dark:text-neutral-400",
                            )}
                        >
                            {label}
                        </span>
                        {index < STEPS.length - 1 && (
                            <span className="mx-1 h-px w-6 bg-neutral-200 dark:bg-neutral-700" />
                        )}
                    </li>
                ))}
            </ol>

            <Form
                action={store()}
                onKeyDown={handleKeyDown}
                onError={(errors) =>
                    setStep(
                        Math.min(
                            ...Object.keys(errors).map(
                                (field) => FIELD_STEPS[field] ?? 0,
                            ),
                        ),
                    )
                }
            >
                {({ errors, processing }) => {
                    const choice = (
                        name: string,
                        column: string,
                        className?: string,
                    ) => (
                        <Field
                            label={column}
                            htmlFor={name}
                            error={errors[name]}
                            className={className}
                        >
                            <Select id={name} name={name} defaultValue="">
                                <option value="">—</option>
                                {(registerOptions[column] ?? []).map(
                                    (option) => (
                                        <option key={option} value={option}>
                                            {option}
                                        </option>
                                    ),
                                )}
                            </Select>
                        </Field>
                    );

                    const text = (
                        name: string,
                        label: string,
                        props: { type?: string; placeholder?: string } = {},
                    ) => (
                        <Field
                            label={label}
                            htmlFor={name}
                            error={errors[name]}
                        >
                            <Input id={name} name={name} {...props} />
                        </Field>
                    );

                    const notes = (name: string, label: string) => (
                        <Field
                            label={label}
                            htmlFor={name}
                            error={errors[name]}
                            className="md:col-span-2"
                        >
                            <Textarea id={name} name={name} rows={2} />
                        </Field>
                    );

                    return (
                        <Card className="max-w-3xl p-5">
                            <h2 className="mb-5 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                                {STEPS[step]}
                            </h2>

                            {stepPanel(
                                0,
                                <>
                                    <Field
                                        label="Dog ID"
                                        htmlFor="scas_id"
                                        error={errors.scas_id}
                                        hint={`Leave blank to use ${nextScasId}.`}
                                    >
                                        <Input
                                            id="scas_id"
                                            name="scas_id"
                                            placeholder={nextScasId}
                                            pattern="[Ss][Cc][Aa][Ss]-\d+"
                                            title="SCAS-### format, e.g. SCAS-012"
                                        />
                                    </Field>
                                    <Field
                                        label="Dog name *"
                                        htmlFor="name"
                                        error={errors.name}
                                    >
                                        <Input
                                            id="name"
                                            name="name"
                                            placeholder="Enter name"
                                            required
                                        />
                                    </Field>
                                    {choice("gender", "Sex")}
                                    {text("breed", "Breed or type", {
                                        placeholder: "e.g. Saluki Mix",
                                    })}
                                    {text("date_of_birth", "Date of birth", {
                                        type: "date",
                                    })}
                                    {choice(
                                        "birth_date_basis",
                                        "Birth date basis",
                                    )}
                                    {choice("size", "Current size")}
                                    {choice(
                                        "expected_adult_size",
                                        "Expected adult size",
                                    )}
                                    <Field
                                        label="Weight (kg)"
                                        htmlFor="weight_kg"
                                        error={errors.weight_kg}
                                    >
                                        <Input
                                            id="weight_kg"
                                            name="weight_kg"
                                            type="number"
                                            step="0.01"
                                            min="0.01"
                                            max="999.99"
                                        />
                                    </Field>
                                    {text("weighed_on", "Date weighed", {
                                        type: "date",
                                    })}
                                </>,
                            )}

                            {stepPanel(
                                1,
                                <>
                                    {choice("publish_to_bot", "Publish to bot")}
                                    {choice(
                                        "adoption_status",
                                        "Adoption status",
                                    )}
                                    {choice("foster_status", "Foster status")}
                                    {choice(
                                        "vaccination_status",
                                        "Vaccination status",
                                    )}
                                    {choice(
                                        "neutering_status",
                                        "Neutering status",
                                    )}
                                    {choice(
                                        "microchip_status",
                                        "Microchip status",
                                    )}
                                </>,
                            )}

                            {stepPanel(
                                2,
                                <>
                                    {choice("energy_level", "Energy level")}
                                    {choice(
                                        "owner_experience",
                                        "Owner experience",
                                    )}
                                    {notes(
                                        "personality_description",
                                        "Personality",
                                    )}
                                    {choice(
                                        "children_assessment",
                                        "Children assessment",
                                        "md:col-span-2",
                                    )}
                                    {notes(
                                        "children_observations",
                                        "Children observations",
                                    )}
                                    {choice(
                                        "dogs_assessment",
                                        "Dogs assessment",
                                        "md:col-span-2",
                                    )}
                                    {notes(
                                        "dogs_observations",
                                        "Dogs observations",
                                    )}
                                    {choice(
                                        "cats_assessment",
                                        "Cats assessment",
                                        "md:col-span-2",
                                    )}
                                    {notes(
                                        "cats_observations",
                                        "Cats observations",
                                    )}
                                    {notes(
                                        "home_requirements",
                                        "Home requirements",
                                    )}
                                    {notes(
                                        "alone_time_observations",
                                        "Alone time observations",
                                    )}
                                </>,
                            )}

                            {stepPanel(
                                3,
                                <>
                                    {choice("house_training", "House training")}
                                    {choice("lead_walking", "Lead walking")}
                                    {notes(
                                        "basic_commands_notes",
                                        "Basic commands",
                                    )}
                                    {notes(
                                        "care_summary",
                                        "Approved care summary",
                                    )}
                                    {notes(
                                        "feeding_guidance",
                                        "Approved feeding guidance",
                                    )}
                                    {notes(
                                        "known_background",
                                        "Known background",
                                    )}
                                </>,
                            )}

                            {stepPanel(
                                4,
                                <>
                                    <Field
                                        label="Profile photo"
                                        htmlFor="photo"
                                        error={errors.photo}
                                        hint="Optional. JPG, PNG or WebP, up to 8 MB. You can add more photos later."
                                        className="md:col-span-2"
                                    >
                                        <Input
                                            id="photo"
                                            name="photo"
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            onChange={(event) => {
                                                const file =
                                                    event.target.files?.[0];
                                                setPhotoPreview(
                                                    file
                                                        ? URL.createObjectURL(
                                                              file,
                                                          )
                                                        : null,
                                                );
                                            }}
                                            className="file:mr-3 file:rounded-md file:border-0 file:bg-brand-50 file:px-3 file:py-1 file:text-xs file:font-medium file:text-brand-800 dark:file:bg-brand-900/60 dark:file:text-brand-200"
                                        />
                                    </Field>
                                    {photoPreview && (
                                        <img
                                            src={photoPreview}
                                            alt="Selected profile photo"
                                            className="size-40 rounded-xl object-cover md:col-span-2"
                                        />
                                    )}
                                    {text("register_photo_url", "Photo URL", {
                                        type: "url",
                                        placeholder: "https://",
                                    })}
                                    {text("profile_url", "Profile URL", {
                                        type: "url",
                                        placeholder: "https://",
                                    })}
                                    {text("last_reviewed_on", "Last reviewed", {
                                        type: "date",
                                    })}
                                    {text("reviewed_by", "Reviewed by")}
                                </>,
                            )}

                            <input
                                type="hidden"
                                name="save_and_add_medical"
                                ref={saveAndAddMedicalRef}
                                defaultValue="0"
                            />

                            <div className="mt-6 flex flex-wrap justify-end gap-2">
                                {step === 0 ? (
                                    <Button
                                        variant="secondary"
                                        onClick={() => window.history.back()}
                                    >
                                        Cancel
                                    </Button>
                                ) : (
                                    <Button
                                        variant="secondary"
                                        onClick={() =>
                                            setStep((value) => value - 1)
                                        }
                                    >
                                        <ArrowLeftIcon className="size-3.5" />
                                        Back
                                    </Button>
                                )}

                                {isLastStep ? (
                                    <>
                                        <Button
                                            type="submit"
                                            variant="secondary"
                                            disabled={processing}
                                            onClick={() => {
                                                if (
                                                    saveAndAddMedicalRef.current
                                                ) {
                                                    saveAndAddMedicalRef.current.value =
                                                        "1";
                                                }
                                            }}
                                        >
                                            Save & Add Medical Details
                                        </Button>
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                        >
                                            Save Dog Record
                                        </Button>
                                    </>
                                ) : (
                                    <Button onClick={goNext}>
                                        Next
                                        <ArrowRightIcon className="size-3.5" />
                                    </Button>
                                )}
                            </div>
                        </Card>
                    );
                }}
            </Form>
        </>
    );
}

DogCreate.layout = (page: ReactElement) => (
    <AuthenticatedLayout>{page}</AuthenticatedLayout>
);
