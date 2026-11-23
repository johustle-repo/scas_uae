<?php

use App\Enums\DogStatus;
use App\Enums\EnergyLevel;
use App\Enums\Gender;
use App\Enums\PhotoKind;
use App\Enums\Size;
use App\Models\Dog;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

test('the create dog form offers the dog register choices and next dog id', function () {
    $user = User::factory()->create();
    Dog::factory()->create(['scas_id' => 'SCAS-007']);

    $this->actingAs($user)->get(route('dogs.create'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('dogs/create')
            ->where('nextScasId', 'SCAS-008')
            ->where('registerOptions.Sex', ['Male', 'Female', 'Unknown'])
            ->has('registerOptions.Children assessment'));
});

test('a dog entered in register format is saved like an imported row', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->post(route('dogs.store'), [
        'name' => 'Luna',
        'gender' => 'Female',
        'breed' => 'Saluki Mix',
        'birth_date_basis' => 'Estimated',
        'size' => 'Medium',
        'expected_adult_size' => 'Large',
        'weight_kg' => '18.5',
        'energy_level' => 'Moderate',
        'publish_to_bot' => 'Yes',
        'adoption_status' => 'Available',
        'children_assessment' => 'Positive observations',
        'cats_assessment' => 'Not suitable',
        'dogs_assessment' => 'Staff review',
        'house_training' => 'Yes',
        'lead_walking' => 'In progress',
        'neutering_status' => 'Yes',
        'known_background' => 'Found near Al Dhaid.',
    ]);

    $dog = Dog::sole();

    $response->assertRedirect(route('dogs.show', $dog));
    expect($dog->scas_id)->toBe('SCAS-001')
        ->and($dog->current_status)->toBe(DogStatus::AtScas)
        ->and($dog->gender)->toBe(Gender::Female)
        ->and($dog->size)->toBe(Size::Medium)
        ->and($dog->expected_adult_size)->toBe(Size::Large)
        ->and($dog->energy_level)->toBe(EnergyLevel::Medium)
        ->and($dog->date_of_birth_is_approximate)->toBeTrue()
        ->and($dog->publish_to_bot)->toBeTrue()
        ->and($dog->adoption_status)->toBe('Available')
        ->and($dog->good_with_children)->toBeTrue()
        ->and($dog->good_with_cats)->toBeFalse()
        ->and($dog->good_with_dogs)->toBeNull()
        ->and($dog->dogs_assessment)->toBe('Staff review')
        ->and($dog->potty_trained)->toBeTrue()
        ->and($dog->leash_trained)->toBeFalse()
        ->and((float) $dog->weight_kg)->toBe(18.5)
        ->and($dog->medicalProfile->spayed_neutered)->toBeTrue()
        ->and($dog->rescueIntake->rescue_story)->toBe('Found near Al Dhaid.');
});

test('only a dog name is required', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->post(route('dogs.store'), [])
        ->assertSessionHasErrors('name');

    $this->actingAs($user)->post(route('dogs.store'), ['name' => 'Rex'])
        ->assertSessionHasNoErrors();

    expect(Dog::sole()->name)->toBe('Rex');
});

test('values outside the dog register choices are rejected', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->post(route('dogs.store'), [
        'name' => 'Rex',
        'gender' => 'male',
        'children_assessment' => 'Loves them',
    ])->assertSessionHasErrors(['gender', 'children_assessment']);

    expect(Dog::count())->toBe(0);
});

test('a dog id can be entered by hand', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->post(route('dogs.store'), [
        'scas_id' => 'scas-120',
        'name' => 'Rex',
    ])->assertSessionHasNoErrors();

    expect(Dog::sole()->scas_id)->toBe('SCAS-120');
});

test('a dog id that is taken or not in the SCAS format is rejected', function (string $scasId) {
    $user = User::factory()->create();
    Dog::factory()->create(['scas_id' => 'SCAS-005']);

    $this->actingAs($user)->post(route('dogs.store'), [
        'scas_id' => $scasId,
        'name' => 'Rex',
    ])->assertSessionHasErrors('scas_id');

    expect(Dog::count())->toBe(1);
})->with(['SCAS-005', 'DOG-12']);

test('a new dog can be registered with a profile photo', function () {
    Storage::fake('local');
    $user = User::factory()->create();

    $this->actingAs($user)->post(route('dogs.store'), [
        'name' => 'Nala',
        'photo' => UploadedFile::fake()->image('nala.jpg'),
    ])->assertSessionHasNoErrors();

    $dog = Dog::sole();

    expect($dog->photos()->sole()->kind)->toBe(PhotoKind::Profile)
        ->and($dog->photo_path)->toBe($dog->photos()->sole()->file_path);
    Storage::disk('local')->assertExists($dog->photo_path);
});

test('a date of birth in the future is rejected', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->post(route('dogs.store'), [
        'name' => 'Rex',
        'date_of_birth' => now()->addYear()->toDateString(),
    ])->assertSessionHasErrors('date_of_birth');
});

test('fields outside the dog register cannot be set through the form', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->post(route('dogs.store'), [
        'name' => 'Rex',
        'photo_path' => 'dog-documents/1/secret.pdf',
        'current_status' => DogStatus::AdoptedUae->value,
    ]);

    expect(Dog::sole()->photo_path)->toBeNull()
        ->and(Dog::sole()->current_status)->toBe(DogStatus::AtScas);
});
