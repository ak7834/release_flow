package com.releaseflow.e2e.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;

public class LoginPageObject {
    private final WebDriver driver;

    public LoginPageObject(WebDriver driver) {
        this.driver = driver;
    }

    public void loginAsDemoRole(String roleLabel) {
        driver.findElement(By.xpath("//button[.//span[normalize-space()='" + roleLabel + "']]")).click();
    }
}
