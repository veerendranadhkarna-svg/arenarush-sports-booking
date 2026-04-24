package com.arenarush.config;

import com.arenarush.entity.Sport;
import com.arenarush.entity.User;
import com.arenarush.repository.SportRepository;
import com.arenarush.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final SportRepository sportRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        seedSports();
        seedAdmin();
    }

    private void seedSports() {
        // Always update image URLs in case they were seeded with broken ones
        updateSportImages();
        if (sportRepository.count() > 0) return;
        List<Sport> sports = List.of(
            Sport.builder().name("Cricket").description("Book a cricket ground for your team").pricePerHour(400.0)
                .imageUrl("https://images.unsplash.com/photo-1593766827959-35570d7fcedf?w=600&q=80&auto=format&fit=crop").active(true).build(),
            Sport.builder().name("Badminton").description("Indoor and outdoor badminton courts").pricePerHour(400.0)
                .imageUrl("https://images.unsplash.com/photo-1599474924187-334a4ae5bd3c?w=600&q=80&auto=format&fit=crop").active(true).build(),
            Sport.builder().name("Tennis").description("Professional tennis courts available").pricePerHour(400.0)
                .imageUrl("https://images.unsplash.com/photo-1521459382675-a3f2f35a6b8c?w=600&q=80&auto=format&fit=crop").active(true).build(),
            Sport.builder().name("Basketball").description("Full-size basketball courts").pricePerHour(400.0)
                .imageUrl("https://images.unsplash.com/photo-1546519638-68e109498ffc?w=600&q=80&auto=format&fit=crop").active(true).build(),
            Sport.builder().name("Volleyball").description("Beach and indoor volleyball").pricePerHour(400.0)
                .imageUrl("https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=600&q=80&auto=format&fit=crop").active(true).build(),
            Sport.builder().name("Football").description("5-a-side and full football pitches").pricePerHour(400.0)
                .imageUrl("https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=600&q=80&auto=format&fit=crop").active(true).build(),
            Sport.builder().name("Table Tennis").description("Indoor table tennis facility").pricePerHour(400.0)
                .imageUrl("https://images.unsplash.com/photo-1534158914592-062992fbe900?w=600&q=80&auto=format&fit=crop").active(true).build(),
            Sport.builder().name("Swimming").description("Olympic-size swimming pool").pricePerHour(400.0)
                .imageUrl("https://images.unsplash.com/photo-1519315901367-f34ff9154487?w=600&q=80&auto=format&fit=crop").active(true).build()
        );
        sportRepository.saveAll(sports);
        System.out.println("✅ Sports seeded!");
    }

    private void updateSportImages() {
        // Fix image URLs for already-seeded sports
        java.util.Map<String, String> imageMap = new java.util.HashMap<>();
        imageMap.put("Cricket",      "https://images.unsplash.com/photo-1593766827959-35570d7fcedf?w=600&q=80&auto=format&fit=crop");
        imageMap.put("Badminton",    "https://images.unsplash.com/photo-1599474924187-334a4ae5bd3c?w=600&q=80&auto=format&fit=crop");
        imageMap.put("Tennis",       "https://images.unsplash.com/photo-1521459382675-a3f2f35a6b8c?w=600&q=80&auto=format&fit=crop");
        imageMap.put("Basketball",   "https://images.unsplash.com/photo-1546519638-68e109498ffc?w=600&q=80&auto=format&fit=crop");
        imageMap.put("Volleyball",   "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=600&q=80&auto=format&fit=crop");
        imageMap.put("Football",     "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=600&q=80&auto=format&fit=crop");
        imageMap.put("Table Tennis", "https://images.unsplash.com/photo-1534158914592-062992fbe900?w=600&q=80&auto=format&fit=crop");
        imageMap.put("Swimming",     "https://images.unsplash.com/photo-1519315901367-f34ff9154487?w=600&q=80&auto=format&fit=crop");

        sportRepository.findAll().forEach(sport -> {
            String newUrl = imageMap.get(sport.getName());
            if (newUrl != null && !newUrl.equals(sport.getImageUrl())) {
                sport.setImageUrl(newUrl);
                sportRepository.save(sport);
                System.out.println("✅ Updated image for: " + sport.getName());
            }
        });
    }

    private void seedAdmin() {
        if (userRepository.existsByEmail("admin@arenarush.com")) return;
        User admin = User.builder()
                .name("Admin")
                .email("admin@arenarush.com")
                .password(passwordEncoder.encode("admin123"))
                .role(User.Role.ADMIN)
                .build();
        userRepository.save(admin);
        System.out.println("✅ Admin user created: admin@arenarush.com / admin123");
    }
}
