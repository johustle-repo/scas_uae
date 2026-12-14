<?php

namespace App\Http\Requests\Dogs;

use App\Support\DogRegister\DogRegisterExport;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

/**
 * A new dog entered by hand, in the same columns and wording as a row of the
 * client's Dog Register, so it is saved exactly like an imported row.
 */
class DogStoreRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Dog IDs are stored in upper case, as the importer does.
     */
    protected function prepareForValidation(): void
    {
        if (filled($this->input('scas_id'))) {
            $this->merge(['scas_id' => Str::upper(Str::squish((string) $this->input('scas_id')))]);
        }
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'scas_id' => ['nullable', 'string', 'max:255', 'regex:/^SCAS-\d+$/', Rule::unique('dogs', 'scas_id')],
            'name' => ['required', 'string', 'max:255'],
            'publish_to_bot' => $this->choice('Publish to bot'),
            'adoption_status' => $this->choice('Adoption status'),
            'foster_status' => $this->choice('Foster status'),
            'gender' => $this->choice('Sex'),
            'breed' => ['nullable', 'string', 'max:255'],
            'date_of_birth' => ['nullable', 'date', 'before_or_equal:today'],
            'birth_date_basis' => $this->choice('Birth date basis'),
            'size' => $this->choice('Current size'),
            'expected_adult_size' => $this->choice('Expected adult size'),
            'weight_kg' => ['nullable', 'numeric', 'gt:0', 'lt:1000'],
            'weighed_on' => ['nullable', 'date', 'before_or_equal:today'],
            'energy_level' => $this->choice('Energy level'),
            'personality_description' => ['nullable', 'string', 'max:65535'],
            'children_assessment' => $this->choice('Children assessment'),
            'children_observations' => ['nullable', 'string', 'max:65535'],
            'dogs_assessment' => $this->choice('Dogs assessment'),
            'dogs_observations' => ['nullable', 'string', 'max:65535'],
            'cats_assessment' => $this->choice('Cats assessment'),
            'cats_observations' => ['nullable', 'string', 'max:65535'],
            'home_requirements' => ['nullable', 'string', 'max:65535'],
            'owner_experience' => $this->choice('Owner experience'),
            'alone_time_observations' => ['nullable', 'string', 'max:65535'],
            'house_training' => $this->choice('House training'),
            'lead_walking' => $this->choice('Lead walking'),
            'basic_commands_notes' => ['nullable', 'string', 'max:65535'],
            'vaccination_status' => $this->choice('Vaccination status'),
            'neutering_status' => $this->choice('Neutering status'),
            'microchip_status' => $this->choice('Microchip status'),
            'care_summary' => ['nullable', 'string', 'max:65535'],
            'feeding_guidance' => ['nullable', 'string', 'max:65535'],
            'known_background' => ['nullable', 'string', 'max:65535'],
            'register_photo_url' => ['nullable', 'url:http,https', 'max:2048'],
            'profile_url' => ['nullable', 'url:http,https', 'max:2048'],
            'last_reviewed_on' => ['nullable', 'date'],
            'reviewed_by' => ['nullable', 'string', 'max:255'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:8192'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'scas_id.regex' => 'The Dog ID must be in the SCAS-### format.',
            'scas_id.unique' => 'This Dog ID is already used by another dog.',
        ];
    }

    /**
     * A field limited to the register's dropdown choices for a column.
     *
     * @return list<mixed>
     */
    protected function choice(string $column): array
    {
        return ['nullable', 'string', Rule::in(DogRegisterExport::DROPDOWNS[$column])];
    }
}
