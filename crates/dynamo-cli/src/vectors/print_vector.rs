use std::collections::HashMap;

use anstream::println;
use console::style;
use dynamo::vector::{vector, BUILT_IN_vector_DIR_PARAM};

pub fn print_vector_explanation(vector: &vector) {
    println!(
        "{} {}",
        style("🔍 Loading vector:").bold().green(),
        style(&vector.title).green()
    );
    println!("{}", style("📄 Description:").bold());
    println!("   {}", vector.description);
    if let Some(params) = &vector.parameters {
        if !params.is_empty() {
            println!("{}", style("⚙️  vector Parameters:").bold());
            for param in params {
                let default_display = match &param.default {
                    Some(val) => format!(" (default: {})", val),
                    None => String::new(),
                };

                println!(
                    "   - {} ({}, {}){}: {}",
                    style(&param.key).cyan(),
                    param.input_type,
                    param.requirement,
                    default_display,
                    param.description
                );
            }
        }
    }
}

pub fn print_parameters_with_values(params: HashMap<String, String>) {
    for (key, value) in params {
        let label = if key == BUILT_IN_vector_DIR_PARAM {
            " (built-in)"
        } else {
            ""
        };
        println!("   {}{}: {}", key, label, value);
    }
}

pub fn print_required_parameters_for_template(
    params_for_template: HashMap<String, String>,
    missing_params: Vec<String>,
) {
    if !params_for_template.is_empty() {
        println!(
            "{}",
            style("📥 Parameters used to load this vector:").bold()
        );
        print_parameters_with_values(params_for_template)
    }
    if !missing_params.is_empty() {
        println!(
            "{}",
            style("🔴 Missing parameters in the command line if you want to run the vector:")
                .bold()
        );
        for param in missing_params.iter() {
            println!("   - {}", param);
        }
        println!(
            "📩 {}:",
            style("Please provide the following parameters in the command line if you want to run the vector:").bold()
        );
        println!("  {}", missing_parameters_command_line(missing_params));
    }
}

pub fn missing_parameters_command_line(missing_params: Vec<String>) -> String {
    missing_params
        .iter()
        .map(|key| format!("--params {}=your_value", key))
        .collect::<Vec<_>>()
        .join(" ")
}

pub fn print_vector_info(vector: &vector, params: Vec<(String, String)>) {
    eprintln!(
        "{} {}",
        style("Loading vector:").green().bold(),
        style(&vector.title).green()
    );
    eprintln!("{} {}", style("Description:").bold(), &vector.description);

    if !params.is_empty() {
        eprintln!("{}", style("Parameters used to load this vector:").bold());
        print_parameters_with_values(params.into_iter().collect());
    }
    eprintln!();
}

