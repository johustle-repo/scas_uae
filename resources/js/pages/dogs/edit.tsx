import { update } from '@/actions/App/Http/Controllers/DogController';
import { PencilIcon } from '@/components/icons';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { AuthenticatedLayout } from '@/layouts/authenticated-layout';
import dogsRoutes from '@/routes/dogs';
import type { Dog, Option } from '@/types/dog';
import { Form, Head, Link } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';

/** Dropdown choices for each Dog Register column, keyed by column header. */
type RegisterOptions = Record<string, string[]>;

interface DogEditProps {
    dog: Dog;
    /** The dog's Dog Register values, keyed by field name. */
    registerValues: Record<string, string | null>;
    registerOptions: RegisterOptions;
    speciesOptions: Option[];
    trainingLevelOptions: Option[];
    statusOptions: Option[];
}

function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {children}
            </CardContent>
        </Card>
    );
}

export default function DogEdit({
    dog,
    registerValues,
    registerOptions,
    speciesOptions,
    trainingLevelOptions,
    statusOptions,
}: DogEditProps) {
    return (
        <>
            <Head title={`Edit ${dog.name}`} />

            <PageHeader
                back={{
                    href: dogsRoutes.show.url(dog.id),
                    label: `Back to ${dog.name}`,
                }}
                title={`Edit ${dog.name}`}
                description="Update any of this dog's profile details."
                icon={PencilIcon}
            />

            <Form action={update(dog.id)} className="space-y-6">
                {({ errors, processing }) => {
                    const registerValue = (name: string) =>
                        registerValues[name] ?? '';

                    const choice = (
                        name: string,
                        column: string,
                        className?: string,
                    ) => {
                        const current = registerValue(name);
                        const options = registerOptions[column] ?? [];

                        return (
                            <Field
                                label={column}
                                htmlFor={name}
                                error={errors[name]}
                                className={className}
                            >
                                <Select
                                    id={name}
                                    name={name}
                                    defaultValue={current}
                                >
                                    <option value="">—</option>
                                    {current !== '' &&
                                        !options.includes(current) && (
                                            <option value={current}>
                                                {current}
                                            </option>
                                        )}
                                    {options.map((option) => (
                                        <option key={option} value={option}>
                                            {option}
                                        </option>
                                    ))}
                                </Select>
                            </Field>
                        );
                    };

                    const enumChoice = (
                        name: string,
                        label: string,
                        options: Option[],
                        defaultValue: string,
                        required = false,
                    ) => (
                        <Field
                            label={label}
                            htmlFor={name}
                            error={errors[name]}
                        >
                            <Select
                                id={name}
                                name={name}
                                defaultValue={defaultValue}
                                required={required}
                            >
                                {!required && <option value="">—</option>}
                                {options.map((o) => (
                                    <option key={o.value} value={o.value}>
                                        {o.label}
                                    </option>
                                ))}
                            </Select>
                        </Field>
                    );

                    const text = (
                        name: string,
                        label: string,
                        defaultValue: string,
                        props: {
                            type?: string;
                            placeholder?: string;
                            required?: boolean;
                        } = {},
                    ) => (
                        <Field
                            label={label}
                            htmlFor={name}
                            error={errors[name]}
                        >
                            <Input
                                id={name}
                                name={name}
                                defaultValue={defaultValue}
                                {...props}
                            />
                        </Field>
                    );

                    const notes = (
                        name: string,
                        label: string,
                        defaultValue: string,
                    ) => (
                        <Field
                            label={label}
                            htmlFor={name}
                            error={errors[name]}
                            className="md:col-span-2"
                        >
                            <Textarea
                                id={name}
                                name={name}
                                rows={2}
                                defaultValue={defaultValue}
                            />
                        </Field>
                    );

                    return (
                        <>
                            <Section title="Basic Details">
                                <Field
                                    label="Dog ID *"
                                    htmlFor="scas_id"
                                    error={errors.scas_id}
                                >
                                    <Input
                                        id="scas_id"
                                        name="scas_id"
                                        defaultValue={dog.scas_id}
                                        pattern="[Ss][Cc][Aa][Ss]-\d+"
                                        title="SCAS-### format, e.g. SCAS-012"
                                        required
                                    />
                                </Field>
                                {text('name', 'Dog name *', dog.name, {
                                    required: true,
                                })}
                                {enumChoice(
                                    'species',
                                    'Species *',
                                    speciesOptions,
                                    dog.species,
                                    true,
                                )}
                                {choice('gender', 'Sex')}
                                {text(
                                    'breed',
                                    'Breed or type',
                                    registerValue('breed'),
                                )}
                                {text(
                                    'colour_markings',
                                    'Colour / Markings',
                                    dog.colour_markings ?? '',
                                )}
                                {text(
                                    'date_of_birth',
                                    'Date of birth',
                                    registerValue('date_of_birth'),
                                    { type: 'date' },
                                )}
                                {choice('birth_date_basis', 'Birth date basis')}
                                {text(
                                    'estimated_age_notes',
                                    'Estimated age notes',
                                    dog.estimated_age_notes ?? '',
                                )}
                                {choice('size', 'Current size')}
                                {choice(
                                    'expected_adult_size',
                                    'Expected adult size',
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
                                        defaultValue={registerValue(
                                            'weight_kg',
                                        )}
                                    />
                                </Field>
                                {text(
                                    'weighed_on',
                                    'Date weighed',
                                    registerValue('weighed_on'),
                                    { type: 'date' },
                                )}
                            </Section>

                            <Section title="Status">
                                {enumChoice(
                                    'current_status',
                                    'Current status *',
                                    statusOptions,
                                    dog.current_status,
                                    true,
                                )}
                                {text(
                                    'current_location',
                                    'Current location',
                                    dog.current_location ?? '',
                                )}
                                {choice('publish_to_bot', 'Publish to bot')}
                                {choice('adoption_status', 'Adoption status')}
                                {choice('foster_status', 'Foster status')}
                                {choice(
                                    'vaccination_status',
                                    'Vaccination status',
                                )}
                                {choice('neutering_status', 'Neutering status')}
                                {choice('microchip_status', 'Microchip status')}
                            </Section>

                            <Section title="Personality & Compatibility">
                                {choice('energy_level', 'Energy level')}
                                {choice('owner_experience', 'Owner experience')}
                                {notes(
                                    'personality_description',
                                    'Personality',
                                    registerValue('personality_description'),
                                )}
                                {notes(
                                    'temperament',
                                    'Temperament',
                                    dog.temperament ?? '',
                                )}
                                {choice(
                                    'children_assessment',
                                    'Children assessment',
                                    'md:col-span-2',
                                )}
                                {notes(
                                    'children_observations',
                                    'Children observations',
                                    registerValue('children_observations'),
                                )}
                                {choice(
                                    'dogs_assessment',
                                    'Dogs assessment',
                                    'md:col-span-2',
                                )}
                                {notes(
                                    'dogs_observations',
                                    'Dogs observations',
                                    registerValue('dogs_observations'),
                                )}
                                {choice(
                                    'cats_assessment',
                                    'Cats assessment',
                                    'md:col-span-2',
                                )}
                                {notes(
                                    'cats_observations',
                                    'Cats observations',
                                    registerValue('cats_observations'),
                                )}
                                <Field
                                    label="Good with adults"
                                    htmlFor="good_with_adults"
                                    error={errors.good_with_adults}
                                >
                                    <Select
                                        id="good_with_adults"
                                        name="good_with_adults"
                                        defaultValue={
                                            dog.good_with_adults === null
                                                ? ''
                                                : dog.good_with_adults
                                                  ? '1'
                                                  : '0'
                                        }
                                    >
                                        <option value="">—</option>
                                        <option value="1">Yes</option>
                                        <option value="0">No</option>
                                    </Select>
                                </Field>
                                {notes(
                                    'home_requirements',
                                    'Home requirements',
                                    registerValue('home_requirements'),
                                )}
                                {notes(
                                    'alone_time_observations',
                                    'Alone time observations',
                                    registerValue('alone_time_observations'),
                                )}
                                {notes(
                                    'behavioural_notes',
                                    'Behavioural notes',
                                    dog.behavioural_notes ?? '',
                                )}
                            </Section>

                            <Section title="Training & Care">
                                {enumChoice(
                                    'training_level',
                                    'Training level',
                                    trainingLevelOptions,
                                    dog.training_level ?? '',
                                )}
                                {choice('house_training', 'House training')}
                                {choice('lead_walking', 'Lead walking')}
                                {notes(
                                    'basic_commands_notes',
                                    'Basic commands',
                                    registerValue('basic_commands_notes'),
                                )}
                                {notes(
                                    'care_summary',
                                    'Approved care summary',
                                    registerValue('care_summary'),
                                )}
                                {notes(
                                    'feeding_guidance',
                                    'Approved feeding guidance',
                                    registerValue('feeding_guidance'),
                                )}
                                {notes(
                                    'special_requirements',
                                    'Special requirements',
                                    dog.special_requirements ?? '',
                                )}
                                {notes(
                                    'known_background',
                                    'Known background',
                                    registerValue('known_background'),
                                )}
                            </Section>

                            <Section title="Links & Review">
                                {text(
                                    'register_photo_url',
                                    'Photo URL',
                                    registerValue('register_photo_url'),
                                    { type: 'url', placeholder: 'https://' },
                                )}
                                {text(
                                    'profile_url',
                                    'Profile URL',
                                    registerValue('profile_url'),
                                    { type: 'url', placeholder: 'https://' },
                                )}
                                {text(
                                    'last_reviewed_on',
                                    'Last reviewed',
                                    registerValue('last_reviewed_on'),
                                    { type: 'date' },
                                )}
                                {text(
                                    'reviewed_by',
                                    'Reviewed by',
                                    registerValue('reviewed_by'),
                                )}
                            </Section>

                            <div className="flex justify-end gap-3">
                                <Link href={dogsRoutes.show.url(dog.id)}>
                                    <Button type="button" variant="secondary">
                                        Cancel
                                    </Button>
                                </Link>
                                <Button type="submit" disabled={processing}>
                                    Save Changes
                                </Button>
                            </div>
                        </>
                    );
                }}
            </Form>
        </>
    );
}

DogEdit.layout = (page: ReactElement) => (
    <AuthenticatedLayout>{page}</AuthenticatedLayout>
);
