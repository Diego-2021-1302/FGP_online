<?php

namespace Tests\Feature;

use App\Models\ProductType;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductTypeTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_endpoint_returns_only_active_product_types(): void
    {
        ProductType::create([
            'name' => 'Televisores',
            'slug' => 'televisores',
            'is_active' => true,
        ]);
        ProductType::create([
            'name' => 'Radios',
            'slug' => 'radios',
            'is_active' => false,
        ]);

        $this->getJson('/api/product-types?all=true')
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.name', 'Televisores');
    }
}
