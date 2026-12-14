<?php

namespace App\Http\Requests\Dogs;

use App\Enums\DogStatus;
use App\Enums\Species;
use App\Enums\TrainingLevel;
use App\Models\Dog;
use App\Support\DogRegister\DogRegisterExport;
use Illuminate\Support\Arr;
use Illuminate\Validation\Rule;

/**
 * An edit to every field of a dog's profile: the Dog Register's columns,
 * validated as when the dog is added, plus the profile fields kept only in
 * the system.
 */
class DogUpdateRequest extends DogStoreRequest
{
    /**
     * The dog's current register values, keyed by column header.
     *
     * @var array<string, mixed>|null
     */
    private ?array $currentRegisterValues = null;

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            ...Arr::except(parent::rules(), ['photo']),
            'scas_id' => ['required', 'string', 'max:255', 'regex:/^SCAS-\d+$/', Rule::unique('dogs', 'scas_id')->ignore($this->dog())],
            ...$this->profileRules(),
        ];
    }

    /**
     * The validated profile fields that are not register columns.
     *
     * @return array<string, mixed>
     */
    public function profileValues(): array
    {
        return $this->safe()->only(['scas_id', ...array_keys($this->profileRules())]);
    }

    /**
     * Rules for the profile fields kept only in the system.
     *
     * @return array<string, mixed>
     */
    private function profileRules(): array
    {
        return [
            'species' => ['required', Rule::enum(Species::class)],
            'colour_markings' => ['nullable', 'string', 'max:255'],
            'estimated_age_notes' => ['nullable', 'string', 'max:255'],
            'current_status' => ['required', Rule::enum(DogStatus::class)],
            'current_location' => ['nullable', 'string', 'max:255'],
            'temperament' => ['nullable', 'string'],
            'good_with_adults' => ['nullable', 'boolean'],
            'training_level' => ['nullable', Rule::enum(TrainingLevel::class)],
            'behavioural_notes' => ['nullable', 'string'],
            'special_requirements' => ['nullable', 'string'],
        ];
    }

    /**
     * A register dropdown field. The dog's current wording is also accepted,
     * so an imported value outside the dropdown can be saved unchanged.
     *
     * @return list<mixed>
     */
    protected function choice(string $column): array
    {
        $this->currentRegisterValues ??= (new DogRegisterExport)->values($this->dog());
        $current = $this->currentRegisterValues[$column] ?? null;

        return ['nullable', 'string', Rule::in(array_values(array_filter([
            ...DogRegisterExport::DROPDOWNS[$column],
            is_string($current) ? $current : null,
        ])))];
    }

    private function dog(): Dog
    {
        /** @var Dog $dog */
        $dog = $this->route('dog');

        return $dog;
    }
}
